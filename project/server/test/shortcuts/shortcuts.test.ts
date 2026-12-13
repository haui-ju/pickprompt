import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createShortcuts } from '../../src/shortcuts/createShortcuts';
import { readShortcuts } from '../../src/shortcuts/readShortcuts';
import { shortcutSignature } from '../../src/shortcuts/shortcutSignature';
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
    expect(readShortcuts(cwd)).toEqual({ pick: 'Alt+P', through: 'Tab' });
    expect(createShortcuts(cwd)).toBe(true);
    expect(createShortcuts(cwd)).toBe(false);
    expect(readShortcuts(cwd)).toEqual({ pick: 'Alt+P', through: 'Tab' });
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
