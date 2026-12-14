import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createConfig } from '../../src/config/createConfig';
import { readConfig } from '../../src/config/readConfig';
import { saveTheme } from '../../src/config/saveTheme';

let cwd: string;

const write = (name: string, content: string) => {
  mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
  writeFileSync(join(cwd, '.pickprompt', name), content);
};
const yaml = () => readFileSync(join(cwd, '.pickprompt/config.yaml'), 'utf8');

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-config-'));
});

afterEach(() => rmSync(cwd, { recursive: true, force: true }));

describe('config.yaml', () => {
  it('sin archivo usa los valores por defecto', () => {
    expect(readConfig(cwd)).toEqual({
      port: 4300,
      origins: ['http://localhost:*', 'http://127.0.0.1:*'],
      theme: 'system',
      look: 'default',
      deliverQueued: false,
      history: { retentionDays: null },
    });
  });

  it('lee history.retentionDays y rechaza valores no positivos', () => {
    mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
    writeFileSync(join(cwd, '.pickprompt/config.yaml'), 'history:\n  retentionDays: 10\n');
    expect(readConfig(cwd).history.retentionDays).toBe(10);
    writeFileSync(join(cwd, '.pickprompt/config.yaml'), 'history:\n  retentionDays: 0\n');
    expect(() => readConfig(cwd)).toThrow(/history/);
  });

  it('respeta el puerto de un config.json anterior', () => {
    write('config.json', '{"port":4411}');
    expect(readConfig(cwd).port).toBe(4411);
  });

  it.each([
    ['yaml roto', 'port: [', 'No pude leer'],
    ['tema desconocido', 'theme: rosa', 'theme'],
    ['origen con comodín en el host', 'origins: ["http://*.test"]', 'origins'],
  ])('avisa de %s', (_case, content, message) => {
    write('config.yaml', content);
    expect(() => readConfig(cwd)).toThrow(message);
  });

  it('crea el archivo una sola vez con lo indicado', () => {
    expect(createConfig(cwd, { port: 4302, origins: ['http://mi-app.test:8080'] })).toBe(true);
    expect(readConfig(cwd)).toMatchObject({ port: 4302, origins: ['http://mi-app.test:8080'] });
    expect(createConfig(cwd, { port: 5000 })).toBe(false);
    expect(readConfig(cwd).port).toBe(4302);
  });

  it('guarda el tema sin perder los comentarios', () => {
    write('config.yaml', '# mi nota\nport: 4302 # otra\n');
    saveTheme(cwd, 'dark');
    expect(yaml()).toContain('# mi nota');
    expect(yaml()).toContain('# otra');
    expect(readConfig(cwd)).toMatchObject({ port: 4302, theme: 'dark' });
  });
});
