import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createShortcuts } from '../../src/shortcuts/createShortcuts';
import { readShortcuts } from '../../src/shortcuts/file/readShortcuts';
import { shortcutSignature } from '../../src/shortcuts/schema/shortcutSignature';
import { DEFAULT_SHORTCUTS } from '../../src/shortcuts/schema/defaultShortcuts';
import { startServer } from '../../src/startServer';

let cwd: string;

const write = (content: string) => {
  mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
  writeFileSync(join(cwd, '.pickprompt/shortcuts.yaml'), content);
};

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-shortcuts-'));
});

afterEach(() => rmSync(cwd, { recursive: true, force: true }));

describe('shortcuts.yaml', () => {
  it('usa Alt+P por defecto y crea el archivo una sola vez', () => {
    expect(readShortcuts(cwd)).toEqual(DEFAULT_SHORTCUTS);
    expect(createShortcuts(cwd)).toBe(true);
    expect(createShortcuts(cwd)).toBe(false);
    expect(readShortcuts(cwd)).toEqual(DEFAULT_SHORTCUTS);
  });

  it.each([
    ['Alt+P', '1000KeyP'],
    ['shift+ctrl+1', '0110Digit1'],
    ['Meta+F2', '0001F2'],
    ['Tab', '0000Tab'],
    ['F4', '0000F4'],
    ['P', undefined],
    ['Ctrl+C', undefined],
    ['Meta+C', undefined],
    ['Hyper+P', undefined],
  ])('traduce %s a %s', (shortcut, signature) => {
    expect(shortcutSignature(shortcut)).toBe(signature);
  });

  it('avisa de un atajo inválido', () => {
    write('pick: Ctrl+C\n');
    expect(() => readShortcuts(cwd)).toThrow('reservados');
  });
});

describe('cargador y panel', () => {
  it('sirve los dos sin token y mete el atajo propio en el cargador', async () => {
    writeFileSync(join(cwd, 'overlay.js'), 'loader()');
    writeFileSync(join(cwd, 'app.js'), 'panel()');
    write('pick: Ctrl+Shift+K\n');
    const server = await startServer({ cwd, port: 0, overlayFile: join(cwd, 'overlay.js') });
    const get = async (path: string) => (await fetch(`http://localhost:${server.port}${path}`)).text();
    expect(await get('/overlay.js')).toBe('window.__ppKey="0110KeyK";loader()');
    expect(await get('/app.js')).toBe('panel()');
    await server.close();
  });
});

describe('editor de atajos (GET/PUT/DELETE /shortcuts)', () => {
  const open = async () => {
    const server = await startServer({ cwd, port: 0 });
    const call = async (method: string, body?: unknown) => {
      const response = await fetch(`http://localhost:${server.port}/shortcuts`, {
        method,
        headers: { 'x-pickprompt-token': server.token, 'content-type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      return { status: response.status, body: await response.json() };
    };
    return { server, call };
  };

  it('cambia un atajo, lo guarda en el archivo y lo devuelve con su firma', async () => {
    const { server, call } = await open();
    const saved = await call('PUT', { area: 'Alt+K' });
    expect(saved.status).toBe(200);
    expect(saved.body.area).toEqual({ name: 'Alt+K', signature: '1000KeyK' });
    expect(readShortcuts(cwd)).toMatchObject({ area: 'Alt+K', pick: 'Alt+P' });
    expect((await call('GET')).body.area.name).toBe('Alt+K');
    await server.close();
  });

  it('un segundo cambio conserva el primero', async () => {
    const { server, call } = await open();
    await call('PUT', { pick: 'Alt+K' });
    const second = await call('PUT', { area: 'Alt+J' });
    expect(second.body.pick.name).toBe('Alt+K');
    expect(readShortcuts(cwd)).toMatchObject({ pick: 'Alt+K', area: 'Alt+J' });
    await server.close();
  });

  it.each([
    ['reservada', { pick: 'Ctrl+C' }],
    ['repetida', { area: 'Alt+P' }],
    ['de una acción desconocida', { otra: 'Alt+K' }],
  ])('rechaza una combinación %s y no toca el archivo', async (_name, body) => {
    const { server, call } = await open();
    createShortcuts(cwd);
    const rejected = await call('PUT', body);
    expect(rejected.status).toBe(400);
    expect(readShortcuts(cwd)).toEqual(DEFAULT_SHORTCUTS);
    await server.close();
  });

  it('restablecer devuelve los valores por defecto', async () => {
    const { server, call } = await open();
    await call('PUT', { pick: 'Alt+K', area: 'Alt+J' });
    const reset = await call('DELETE');
    expect(reset.body.pick.name).toBe('Alt+P');
    expect(readShortcuts(cwd)).toEqual(DEFAULT_SHORTCUTS);
    await server.close();
  });

  it('el archivo editado a mano con dos acciones iguales no arranca', () => {
    write('pick: Alt+K\narea: Alt+K\n');
    expect(() => readShortcuts(cwd)).toThrow('mismo atajo');
  });
});
