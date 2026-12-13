import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { startServer } from '../../src/startServer';

type Server = Awaited<ReturnType<typeof startServer>>;

let cwd: string;
let server: Server | undefined;
let clock = Date.parse('2026-12-01T10:00:00');

const historyRoot = () => join(cwd, '.pickprompt/history');

const entryDirs = () => readdirSync(historyRoot()).map(name => join(historyRoot(), name));

const entries = () => entryDirs().map(dir => JSON.parse(readFileSync(join(dir, 'entry.json'), 'utf8')));

const start = async (config = 'deliverQueued: true\n') => {
  mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
  writeFileSync(join(cwd, '.pickprompt/config.yaml'), config);
  server = await startServer({ cwd, port: 0, now: () => (clock += 1000) });
  return server;
};

const call = async (path: string, body?: unknown, method = body ? 'POST' : 'GET') => {
  const response = await fetch(`http://localhost:${server!.port}${path}`, {
    method,
    headers: { 'x-pickprompt-token': server!.token, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return response.status === 204 ? undefined : response.json();
};

const send = async (body: Record<string, unknown>) => (await call('/events', { prompt: 'x', ...body })).id as string;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-history-'));
});

afterEach(async () => {
  await server?.close();
  server = undefined;
  rmSync(cwd, { recursive: true, force: true });
});

describe('historial: guardar', () => {
  it('guarda una carpeta por prompt con entry.json y entry.md, sin parámetros de la URL', async () => {
    await start();
    await send({
      prompt: 'ponlo rojo',
      page: '/rooms?id=5#precio',
      template: 'standard',
      element: {
        tag: 'button',
        selector: 'main > button',
        text: 'Guardar',
        source: { file: 'app/Save.tsx', line: 12, precision: 'line' },
      },
    });
    const [dir] = entryDirs();
    expect(dir).toMatch(/\/20261201-1000-[0-9a-f-]+$/);
    const entry = JSON.parse(readFileSync(join(dir, 'entry.json'), 'utf8'));
    expect(entry).toMatchObject({
      template: 'standard',
      page: '/rooms',
      state: 'pending',
      element: {
        tag: 'button',
        selector: 'main > button',
        text: 'Guardar',
        source: { file: 'app/Save.tsx', line: 12 },
      },
    });
    expect(entry.exchanges[0].prompt).toBe('ponlo rojo');
    const markdown = readFileSync(join(dir, 'entry.md'), 'utf8');
    expect(markdown).toContain('# ponlo rojo');
    expect(markdown).toContain('- Página: /rooms');
    expect(markdown).not.toContain('precio');
    expect(readFileSync(join(dir, 'entry.json'), 'utf8')).not.toContain('id=5');
  });

  it('al responder añade resumen, archivos cambiados, bloques y tiempo', async () => {
    await start();
    const id = await send({ prompt: 'azul' });
    await call(`/events/${id}/reply`, {
      status: 'done',
      message: 'Cambié el color.\n\n## Archivos\n\n- app/page.tsx:3 — el color\n- lib/theme.ts — el token',
    });
    const [entry] = entries();
    const [exchange] = entry.exchanges;
    expect(entry.state).toBe('done');
    expect(exchange.summary).toBe('Cambié el color.');
    expect(exchange.files).toEqual([
      { file: 'app/page.tsx', line: 3, note: 'el color' },
      { file: 'lib/theme.ts', note: 'el token' },
    ]);
    expect(exchange.blocks.map((block: { type: string }) => block.type)).toEqual(['text', 'section', 'files']);
    expect(exchange.responseMs).toBeGreaterThan(0);
    expect(readFileSync(join(entryDirs()[0], 'entry.md'), 'utf8')).toContain('- app/page.tsx:3 — el color');
  });

  it('guarda todos los archivos cambiados aunque el panel solo muestre cuatro', async () => {
    await start();
    const id = await send({ prompt: 'muchos' });
    const names = ['a', 'b', 'c', 'd', 'e', 'f'].map(name => `app/${name}.tsx`);
    await call(`/events/${id}/reply`, {
      status: 'done',
      message: `Listo.\n\n## Archivos\n\n${names.map(name => `- ${name} — cambio`).join('\n')}`,
    });
    const [entry] = entries();
    expect(entry.exchanges[0].files.map((file: { file: string }) => file.file)).toEqual(names);
    const files = entry.exchanges[0].blocks.find((block: { type: string }) => block.type === 'files');
    expect(files.items).toHaveLength(4);
  });

  it('un pedido fallido o cancelado también queda', async () => {
    await start();
    const failed = await send({ prompt: 'falla' });
    await call(`/events/${failed}/reply`, { status: 'error', message: 'no existe el archivo' });
    const cancelled = await send({ prompt: 'mejor no' });
    await call(`/events/${cancelled}`, undefined, 'DELETE');
    const states = Object.fromEntries(entries().map(entry => [entry.exchanges[0].prompt, entry.state]));
    expect(states).toEqual({ falla: 'error', 'mejor no': 'cancelled' });
    expect(entries().find(entry => entry.state === 'error').exchanges[0].reason).toBe('no existe el archivo');
  });

  it('guarda los pasos que Claude anuncia mientras trabaja', async () => {
    await start();
    const id = await send({ prompt: 'algo' });
    await call(`/agent/ack/${id}`, {});
    await call('/agent/activity', { text: 'Leyendo app/page.tsx' });
    await call('/agent/activity', { text: 'Editando app/page.tsx' });
    await call('/agent/activity', { text: 'Editar app/page.tsx', waiting: true });
    const [entry] = entries();
    expect(entry.state).toBe('delivered');
    expect(entry.exchanges[0].steps.map((step: { text: string }) => step.text)).toEqual([
      'Leyendo app/page.tsx',
      'Editando app/page.tsx',
      'Editar app/page.tsx',
    ]);
  });

  it('las repreguntas y contestaciones van en la misma entrada y un reintento guarda el original', async () => {
    await start();
    const first = await send({ prompt: '¿de dónde sale?', template: 'ask' });
    await call(`/events/${first}/reply`, { status: 'answer', message: '> de la API' });
    const second = await send({ prompt: 'ya, ¿y el IVA?', template: 'ask', replyTo: first });
    await call(`/events/${second}/reply`, { status: 'answer', message: '> 18 %' });
    const retry = await send({ prompt: 'otra vez', retryOf: second });
    expect(entries()).toHaveLength(2);
    const conversation = entries().find(entry => entry.exchanges.length === 2);
    expect(conversation.exchanges.map((exchange: { prompt: string }) => exchange.prompt)).toEqual([
      '¿de dónde sale?',
      'ya, ¿y el IVA?',
    ]);
    expect(conversation.exchanges[1].replyTo).toBe(first);
    expect(entries().find(entry => entry.id === retry).exchanges[0].retryOf).toBe(second);
  });

  it('un replyTo que el servidor no recuerda abre una entrada nueva', async () => {
    await start();
    await send({ prompt: 'sigue', replyTo: 'desconocido' });
    expect(entries()).toHaveLength(1);
    expect(entries()[0].exchanges[0].replyTo).toBe('desconocido');
  });
});

describe('historial: arranque y retención', () => {
  it('al arrancar marca como interrumpidas las entradas a medias', async () => {
    await start();
    const pending = await send({ prompt: 'pendiente' });
    const done = await send({ prompt: 'listo' });
    await call(`/events/${done}/reply`, { status: 'done', message: 'ok' });
    await server!.close();
    server = undefined;
    await start();
    const states = Object.fromEntries(entries().map(entry => [entry.id, entry.state]));
    expect(states).toEqual({ [pending]: 'interrupted', [done]: 'done' });
    expect(readFileSync(join(entryDirs()[0], 'entry.md'), 'utf8')).toMatch(/Estado: (interrupted|done)/);
  });

  it('sin retentionDays no se borra nada y con un número se borra lo antiguo al arrancar', async () => {
    await start();
    await send({ prompt: 'viejo' });
    clock += 11 * 86_400_000;
    await send({ prompt: 'reciente' });
    await server!.close();
    server = undefined;

    await start('deliverQueued: true\n');
    expect(entries()).toHaveLength(2);
    await server!.close();
    server = undefined;

    await start('deliverQueued: true\nhistory:\n  retentionDays: 10\n');
    expect(entries().map(entry => entry.exchanges[0].prompt)).toEqual(['reciente']);
  });
});
