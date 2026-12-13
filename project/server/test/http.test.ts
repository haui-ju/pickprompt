import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { startServer } from '../src/startServer';

const LOCAL = 'http://localhost:3000';
let cwd: string;
let server: Awaited<ReturnType<typeof startServer>>;

const url = (path: string) => `http://127.0.0.1:${server.port}${path}`;
const auth = () => ({ 'x-pickprompt-token': server.token });

beforeEach(async () => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-http-'));
  writeFileSync(join(cwd, 'overlay.js'), 'overlay');
  mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
  writeFileSync(join(cwd, '.pickprompt/config.yaml'), 'deliverQueued: true\n');
  server = await startServer({ cwd, port: 0, overlayFile: join(cwd, 'overlay.js') });
});

afterEach(async () => {
  await server.close();
  rmSync(cwd, { recursive: true, force: true });
});

describe('contrato HTTP', () => {
  it('responde 401 antes que 404 en una ruta desconocida sin token', async () => {
    const res = await fetch(url('/nada'));
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ code: 'unauthorized' });
  });

  it('responde 404 con código en una ruta desconocida con token', async () => {
    const res = await fetch(url('/nada'), { headers: auth() });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ code: 'not_found' });
  });

  it('responde 400 con los problemas cuando el cuerpo no es JSON', async () => {
    const res = await fetch(url('/events'), { method: 'POST', headers: auth(), body: 'no es json' });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.code).toBe('invalid_event');
    expect(Array.isArray(body.issues)).toBe(true);
  });

  it('devuelve las cabeceras CORS exactas en el preflight', async () => {
    const res = await fetch(url('/events'), { method: 'OPTIONS', headers: { origin: LOCAL } });
    expect(res.status).toBe(204);
    expect(Object.fromEntries(res.headers)).toMatchObject({
      'access-control-allow-origin': LOCAL,
      'access-control-allow-headers': 'content-type, x-pickprompt-token',
      'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS',
      vary: 'Origin',
    });
  });

  it('añade CORS también a las respuestas de error', async () => {
    const res = await fetch(url('/stats'), { headers: { origin: LOCAL } });
    expect(res.status).toBe(401);
    expect(res.headers.get('access-control-allow-origin')).toBe(LOCAL);
  });

  it('responde 409 con código al responder dos veces', async () => {
    const headers = { ...auth(), 'content-type': 'application/json' };
    const created = await fetch(url('/events'), { method: 'POST', headers, body: JSON.stringify({ prompt: 'x' }) });
    expect(created.status).toBe(201);
    const { id } = await created.json();
    const reply = () =>
      fetch(url(`/events/${id}/reply`), { method: 'POST', headers, body: JSON.stringify({ status: 'done' }) });
    expect((await reply()).status).toBe(200);
    const second = await reply();
    expect(second.status).toBe(409);
    expect(await second.json()).toEqual({ code: 'already_answered' });
  });

  it('entrega cada evento al oyente como un bloque SSE con nombre y datos', async () => {
    const controller = new AbortController();
    const stream = await fetch(url('/agent/stream'), { headers: auth(), signal: controller.signal });
    expect(stream.headers.get('content-type')).toContain('text/event-stream');
    const headers = { ...auth(), 'content-type': 'application/json' };
    await fetch(url('/events'), { method: 'POST', headers, body: JSON.stringify({ prompt: 'hola' }) });
    const decoder = new TextDecoder();
    let text = '';
    for await (const chunk of stream.body!) {
      text += decoder.decode(chunk, { stream: true });
      if (/event: prompt\ndata: .*\n\n/.test(text)) break;
    }
    controller.abort();
    const data = JSON.parse(text.match(/^data: (.+)$/m)![1]);
    expect(data).toMatchObject({ type: 'prompt', prompt: 'hola', state: 'pending' });
  });
});
