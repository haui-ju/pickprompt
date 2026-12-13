import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { startServer } from '../../src/startServer';
import { createTemplates } from '../../src/templates/createTemplates';
import { readTemplates } from '../../src/templates/reader/readTemplates';
import { TemplatesService } from '../../src/templates/templates.service';

let cwd: string;

const file = (name: string) => join(cwd, '.pickprompt/templates', name);
const write = (name: string, source: string) => {
  mkdirSync(join(cwd, '.pickprompt/templates'), { recursive: true });
  writeFileSync(file(name), source);
};
const header = (fields: string) => `---\n${fields}\n---\nreglas\n`;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-templates-'));
});

afterEach(() => rmSync(cwd, { recursive: true, force: true }));

describe('plantillas', () => {
  it('sin carpeta ofrece Normal, Preguntar e Insertar con Normal por defecto', () => {
    const list = new TemplatesService(cwd).list();
    expect(list.map(item => item.name)).toEqual(['Normal', 'Preguntar', 'Insertar']);
    expect(list.filter(item => item.default).map(item => item.key)).toEqual(['standard']);
  });

  it('ordena, cambia un icono desconocido por edit y avisa de la cabecera rota', () => {
    write('b.md', header('name: B\norder: 2\nicon: nope'));
    write('a.md', header('name: A\norder: 1\nicon: bug'));
    write('roto.md', header('name: [sin cerrar'));
    write('sinCabecera.md', 'solo texto');
    const { templates, broken } = readTemplates(cwd);
    expect(templates.map(item => [item.key, item.icon])).toEqual([
      ['a', 'bug'],
      ['b', 'edit'],
    ]);
    expect(broken.sort()).toEqual(['roto.md', 'sinCabecera.md']);
    expect(new TemplatesService(cwd).defaultKey()).toBe('a');
  });

  it('une las reglas comunes con las del tipo, leídas en cada petición', () => {
    write('a.md', header('name: A'));
    const service = new TemplatesService(cwd);
    expect(service.rulesFor('a')).toBe('reglas');
    write('common.md', 'para todos\n');
    expect(service.rulesFor('a')).toBe('para todos\n\nreglas');
  });

  it('las reglas por defecto mandan preguntar con question y usar la posición al insertar', () => {
    const service = new TemplatesService(cwd);
    expect(service.rulesFor('standard')).toContain('responde question');
    expect(service.rulesFor('insert')).toContain('position');
    expect(service.rulesFor('insert')).toContain('responde question');
  });

  it('crea los archivos que faltan sin tocar los editados', () => {
    write('ask.md', 'mío');
    expect(createTemplates(cwd)).toBe(true);
    expect(readFileSync(file('ask.md'), 'utf8')).toBe('mío');
    expect(readFileSync(file('standard.md'), 'utf8')).toContain('name: Normal');
    expect(createTemplates(cwd)).toBe(false);
  });

  it('GET /templates ve un tipo añadido sin reiniciar', async () => {
    createTemplates(cwd);
    const server = await startServer({ cwd, port: 0 });
    const keys = async () => {
      const res = await fetch(`http://localhost:${server.port}/templates`, {
        headers: { 'x-pickprompt-token': server.token },
      });
      return (await res.json()).templates.map((item: { key: string }) => item.key);
    };
    expect(await keys()).toEqual(['standard', 'ask', 'insert']);
    write('estilos.md', header('name: Estilos\norder: 4'));
    expect(await keys()).toEqual(['standard', 'ask', 'insert', 'estilos']);
    await server.close();
  });
});

describe('plantillas que piden estilos', () => {
  it('el resumen trae la lista resuelta de cada plantilla', () => {
    write('a.md', header('name: A\nstyles: true'));
    write('b.md', header('name: B\nstyles: color, padding; x'));
    write('c.md', header('name: C\nstyles:\n  - font-size\n  - margin'));
    write('d.md', header('name: D'));
    const byKey = Object.fromEntries(new TemplatesService(cwd).list().map(item => [item.key, item.styles]));
    expect(byKey.a).toContain('background-color');
    expect(byKey.b).toEqual(['color']);
    expect(byKey.c).toEqual(['font-size', 'margin']);
    expect(byKey.d).toBeUndefined();
  });
});
