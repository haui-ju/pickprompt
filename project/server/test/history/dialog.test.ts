import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { startServer } from '../../src/startServer';

type Server = Awaited<ReturnType<typeof startServer>>;

let cwd: string;
let server: Server | undefined;
let clock = Date.parse('2026-12-01T10:00:00');

const call = async (path: string, body?: unknown, method = body ? 'POST' : 'GET') => {
  const response = await fetch(`http://localhost:${server!.port}${path}`, {
    method,
    headers: { 'x-pickprompt-token': server!.token, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: await response.json() };
};

const start = async (config = 'deliverQueued: true\n') => {
  mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
  writeFileSync(join(cwd, '.pickprompt/config.yaml'), config);
  server = await startServer({ cwd, port: 0, now: () => (clock += 60_000) });
};

const element = {
  tag: 'button',
  selector: '#save',
  text: 'Guardar',
  source: { file: 'a.tsx', line: 3, precision: 'line' },
};

const entry = async (body: Record<string, unknown>, status = 'done', message = 'Listo') => {
  const { body: created } = await call('/events', { prompt: 'x', element, ...body });
  await call(`/events/${created.id}/reply`, { status, message });
  return created.id as string;
};

const list = async (query = '') => (await call(`/history${query}`)).body;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-dialog-'));
});

afterEach(async () => {
  await server?.close();
  server = undefined;
  rmSync(cwd, { recursive: true, force: true });
});

describe('consulta del historial', () => {
  it('pagina de 20 en 20, del más reciente al más antiguo, con el total', async () => {
    await start();
    for (let index = 1; index <= 25; index += 1) await entry({ prompt: `pedido ${index}` });
    const first = await list('?limit=20');
    expect(first.total).toBe(25);
    expect(first.entries).toHaveLength(20);
    expect(first.entries[0].prompt).toBe('pedido 25');
    const second = await list('?limit=20&offset=20');
    expect(second.entries.map((item: { prompt: string }) => item.prompt)).toEqual([
      'pedido 5',
      'pedido 4',
      'pedido 3',
      'pedido 2',
      'pedido 1',
    ]);
  });

  it('filtra por uno o varios tipos, y una entrada de picks aparece en cualquiera de los suyos', async () => {
    await start();
    await entry({ prompt: 'normal', template: 'standard' });
    await entry({ prompt: 'insertar', template: 'insert' });
    await entry({ prompt: 'preguntar', template: 'ask' });
    const picks = [
      { prompt: 'a', template: 'standard', element },
      { prompt: 'b', template: 'insert', element },
    ];
    await entry({ prompt: '1. a\n2. b', picks });
    const prompts = async (types: string) =>
      (await list(`?types=${types}`)).entries.map((item: { prompt: string }) => item.prompt).sort();
    expect(await prompts('insert')).toEqual(['1. a\n2. b', 'insertar']);
    expect(await prompts('insert,ask')).toEqual(['1. a\n2. b', 'insertar', 'preguntar']);
    expect(await prompts('ask')).toEqual(['preguntar']);
  });

  it('Fallidos deja error, parcial e interrumpido, y la búsqueda mira prompt y archivos', async () => {
    await start();
    await entry({ prompt: 'bien' });
    await entry({ prompt: 'mal' }, 'error', 'no pude');
    await entry({ prompt: 'a medias' }, 'partial', 'unos sí');
    const failed = await list('?failed=1');
    expect(failed.entries.map((item: { prompt: string }) => item.prompt).sort()).toEqual(['a medias', 'mal']);
    const withFile = await entry({ prompt: 'otro' }, 'done', 'Hecho\n\n## Archivos\n\n- lib/precio.ts:2 — el precio');
    expect((await list('?q=PRECIO')).entries.map((item: { id: string }) => item.id)).toEqual([withFile]);
    expect((await list('?q=mal&failed=1')).total).toBe(1);
  });

  it('devuelve una entrada completa, 404 si no existe y 400 con una consulta inválida', async () => {
    await start();
    const id = await entry({ prompt: 'leer' });
    const found = await call(`/history/${id}`);
    expect(found.body).toMatchObject({ id, state: 'done' });
    expect(found.body.exchanges[0].message).toBe('Listo');
    expect((await call('/history/nada')).status).toBe(404);
    expect((await call('/history?limit=0')).status).toBe(400);
  });
});

describe('reejecutar', () => {
  it('crea un evento con los datos de la entrada fallida y rerunOf', async () => {
    await start();
    const id = await entry({ prompt: 'ponlo rojo', template: 'insert', position: 'top' }, 'error', 'no pude');
    const rerun = await call(`/history/${id}/rerun`, {});
    expect(rerun.status).toBe(201);
    const event = (await call(`/events/${rerun.body.id}`)).body;
    expect(event).toMatchObject({ prompt: 'ponlo rojo', template: 'insert', position: 'top', rerunOf: id });
    expect(event.element).toMatchObject({ tag: 'button', selector: '#save', source: { file: 'a.tsx' } });
    expect((await list()).total).toBe(2);
  });

  it('un envío de picks se reejecuta con sus picks y los adjuntos ya guardados', async () => {
    await start();
    const picks = [
      { prompt: 'a', template: 'standard', element },
      { prompt: 'b', template: 'insert', position: 'left', element },
    ];
    const attachments = [{ name: 'ref.png', mime: 'image/png', data: Buffer.from('x').toString('base64') }];
    const id = await entry({ prompt: '1. a\n2. b', picks, attachments }, 'partial', 'uno falló');
    const original = (await call(`/events/${id}`)).body;
    const rerun = await call(`/history/${id}/rerun`, {});
    const event = (await call(`/events/${rerun.body.id}`)).body;
    expect(event.picks.map((pick: { prompt: string; position?: string }) => [pick.prompt, pick.position])).toEqual([
      ['a', undefined],
      ['b', 'left'],
    ]);
    expect(event.attachments).toEqual(original.attachments);
  });

  it('rechaza reejecutar lo que terminó bien o no existe, y avisa si no hay agente', async () => {
    await start();
    const ok = await entry({ prompt: 'bien' });
    expect((await call(`/history/${ok}/rerun`, {})).status).toBe(409);
    expect((await call('/history/nada/rerun', {})).status).toBe(404);
    expect((await list()).total).toBe(1);
    const failed = await entry({ prompt: 'mal' }, 'error');
    await server?.close();
    await start('deliverQueued: false\n');
    const response = await call(`/history/${failed}/rerun`, {});
    expect(response).toMatchObject({ status: 409, body: { code: 'agent_absent' } });
  });
});
