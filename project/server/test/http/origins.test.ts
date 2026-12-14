import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { createOriginMatcher } from '../../src/http/createOriginMatcher';
import { startServer } from '../../src/startServer';

let cwd: string;

afterEach(() => cwd && rmSync(cwd, { recursive: true, force: true }));

describe('createOriginMatcher', () => {
  it.each([
    [['http://localhost:*'], 'http://localhost:3000', true],
    [['http://localhost:*'], 'http://localhost', true],
    [['http://localhost:*'], 'https://localhost:3000', false],
    [['http://localhost:*'], 'http://localhost.evil.com:3000', false],
    [['http://mi-app.test:8080'], 'http://mi-app.test:8080', true],
    [['http://mi-app.test:8080'], 'http://mi-app.test:9090', false],
    [['*'], 'https://cualquiera.com', true],
    [['*'], 'null', false],
  ])('%j permite %s: %s', (patterns, origin, allowed) => {
    expect(createOriginMatcher(patterns)(origin)).toBe(allowed);
  });
});

describe('orígenes del servidor', () => {
  it('entrega token y tema solo a los permitidos y dice cuál se rechazó', async () => {
    cwd = mkdtempSync(join(tmpdir(), 'pickprompt-origins-'));
    mkdirSync(join(cwd, '.pickprompt'));
    writeFileSync(join(cwd, '.pickprompt/config.yaml'), 'origins: ["http://mi-app.test:8080"]\ntheme: dark\n');
    const server = await startServer({ cwd, port: 0 });
    const url = `http://localhost:${server.port}`;
    const handshake = (origin: string) => fetch(`${url}/handshake`, { headers: { origin } });

    const allowed = await handshake('http://mi-app.test:8080');
    expect(await allowed.json()).toEqual({
      token: server.token,
      theme: 'dark',
      shortcuts: {
        pick: { name: 'Alt+P', signature: '1000KeyP' },
        through: { name: 'Tab', signature: '0000Tab' },
        area: { name: 'Alt+S', signature: '1000KeyS' },
        pause: { name: 'Alt+A', signature: '1000KeyA' },
        markdown: { name: 'Alt+M', signature: '1000KeyM' },
      },
      themeCss: '',
    });

    const rejected = await handshake('http://localhost:3000');
    expect(rejected.status).toBe(403);
    expect(rejected.headers.get('access-control-allow-origin')).toBe('http://localhost:3000');
    expect(await rejected.json()).toEqual({ code: 'forbidden_origin', origin: 'http://localhost:3000' });

    const preflight = await fetch(`${url}/events`, { method: 'OPTIONS', headers: { origin: 'http://localhost:3000' } });
    expect(preflight.status).toBe(403);

    const saved = await fetch(`${url}/theme`, {
      method: 'PUT',
      headers: { 'x-pickprompt-token': server.token, 'content-type': 'application/json' },
      body: '{"theme":"light"}',
    });
    expect(saved.status).toBe(204);
    expect((await (await handshake('http://mi-app.test:8080')).json()).theme).toBe('light');
    await server.close();
  });
});
