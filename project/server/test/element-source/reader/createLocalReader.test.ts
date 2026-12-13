import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isLocalOrigin } from '../../../src/http/isLocalOrigin';
import { createLocalReader } from '../../../src/element-source/reader/createLocalReader';

let root: string;

const write = (path: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), 'export {};\n');
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'pickprompt-source-'));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('createLocalReader', () => {
  it('no lee fuera del proyecto ni pide direcciones externas', async () => {
    const fetchFn = vi.fn();
    const reader = createLocalReader({ root, fetchFn, signal: AbortSignal.timeout(1000), isReadable: isLocalOrigin });
    await expect(reader.read('file:///etc/hostname')).rejects.toThrow('outside_root');
    await expect(reader.read('http://example.com/a.js')).rejects.toThrow('not_local');
    await expect(reader.post('https://localhost/x', {})).rejects.toThrow('not_local');
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('rechaza una respuesta demasiado grande', async () => {
    const fetchFn = async () => new Response('x', { headers: { 'content-length': String(30 * 1024 * 1024) } });
    const reader = createLocalReader({ root, fetchFn, signal: AbortSignal.timeout(1000), isReadable: isLocalOrigin });
    await expect(reader.read('http://localhost:3000/a.js')).rejects.toThrow('too_large');
  });
});
