import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { startServer } from '../../src/startServer';

let root: string;

beforeEach(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'pickprompt-editor-')));
  mkdirSync(join(root, 'app'));
  writeFileSync(join(root, 'app/page.tsx'), 'export {};\n');
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('POST /open', () => {
  it('abre en su línea solo archivos del proyecto y avisa si no hay editor', async () => {
    const launch = vi.fn();
    const server = await startServer({ cwd: root, port: 0, launch });
    const post = (body: unknown, token = server.token) =>
      fetch(`http://localhost:${server.port}/open`, {
        method: 'POST',
        headers: { 'x-pickprompt-token': token, 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });

    expect((await post({ file: 'app/page.tsx' }, 'otro')).status).toBe(401);
    expect((await post({ file: '' })).status).toBe(400);
    expect((await post({ file: '/etc/hostname' })).status).toBe(404);
    expect((await post({ file: 'app/falta.tsx' })).status).toBe(404);
    expect(launch).not.toHaveBeenCalled();

    expect((await post({ file: 'app/page.tsx', line: 7 })).status).toBe(200);
    expect(launch.mock.calls[0][0]).toBe(`${join(root, 'app/page.tsx')}:7:1`);

    launch.mockImplementation((_file, _editor, onError) => onError('x', 'sin editor'));
    expect((await post({ file: 'app/page.tsx' })).status).toBe(502);
    await server.close();
  });
});
