import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { readConfig } from '../../src/config/readConfig';
import { startServer } from '../../src/startServer';
import { readThemeCss } from '../../src/theme/readThemeCss';

let cwd: string;

const write = (name: string, content: string) => {
  mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
  writeFileSync(join(cwd, '.pickprompt', name), content);
};

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-look-'));
});

afterEach(() => rmSync(cwd, { recursive: true, force: true }));

describe('look y tema propio', () => {
  it('sin nada el CSS está vacío', () => {
    expect(readThemeCss(cwd, 'default')).toBe('');
  });

  it('el preset de rupert cambia el acento', () => {
    expect(readThemeCss(cwd, 'rupert')).toContain('--pickprompt-accent');
  });

  it('el theme.css del proyecto va después del preset', () => {
    write('theme.css', ':host{--pickprompt-accent:red}');
    const css = readThemeCss(cwd, 'rupert');
    expect(css.endsWith(':host{--pickprompt-accent:red}')).toBe(true);
  });

  it('ignora un theme.css demasiado grande', () => {
    write('theme.css', 'a'.repeat(20_001));
    expect(readThemeCss(cwd, 'default')).toBe('');
  });

  it('un look desconocido hace fallar la configuración', () => {
    write('config.yaml', 'look: neón\n');
    expect(() => readConfig(cwd)).toThrow('look');
  });

  it('el handshake entrega el CSS del look y del proyecto', async () => {
    write('config.yaml', 'look: rupert\n');
    write('theme.css', '/* propio */');
    const server = await startServer({ cwd, port: 0 });
    const body = await (
      await fetch(`http://localhost:${server.port}/handshake`, { headers: { origin: 'http://localhost:3000' } })
    ).json();
    expect(body.themeCss).toContain('--pickprompt-accent');
    expect(body.themeCss).toContain('/* propio */');
    await server.close();
  });
});
