import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { resolveProjectFile } from '../../../src/element-source/position/resolveProjectFile';

let root: string;

const write = (path: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), 'export {};\n');
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'pickprompt-source-'));
  write('app/components/Card.tsx');
  write('apps/a/src/main.jsx');
  write('apps/b/src/main.jsx');
  write('node_modules/lib/index.js');
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('resolveProjectFile', () => {
  it('acepta una ruta absoluta, una URL y una ruta relativa que coinciden una vez', async () => {
    const card = 'app/components/Card.tsx';
    expect(await resolveProjectFile(root, join(root, card))).toBe(card);
    expect(await resolveProjectFile(root, `http://localhost:5173/components/Card.tsx`)).toBe(card);
    expect(await resolveProjectFile(root, `[project]/${card}`)).toBe(card);
  });

  it('no afirma un archivo ambiguo, ausente, de librería o fuera del proyecto', async () => {
    expect(await resolveProjectFile(root, 'src/main.jsx')).toBeUndefined();
    expect(await resolveProjectFile(root, 'app/Missing.tsx')).toBeUndefined();
    expect(await resolveProjectFile(root, 'lib/index.js')).toBeUndefined();
    expect(await resolveProjectFile(root, '/etc/hostname')).toBeUndefined();
  });
});
