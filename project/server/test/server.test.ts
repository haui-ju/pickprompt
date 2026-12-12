import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { networkInterfaces, tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { readSession } from '../src/session/readSession';
import { startServer } from '../src/startServer';

let cwd: string;
let server: Awaited<ReturnType<typeof startServer>>;
let clock = 0;

const call = (path: string, init: RequestInit & { token?: string | null } = {}) => {
  const { token = server.token, ...rest } = init;
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (token) headers['x-pickprompt-token'] = token;
  return fetch(`http://127.0.0.1:${server.port}${path}`, { ...rest, headers });
};

const post = (path: string, body: unknown, token?: string | null) =>
  call(path, { method: 'POST', body: JSON.stringify(body), token });

beforeEach(async () => {
  clock = 1000;
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-'));
  server = await startServer({ cwd, port: 0, timeoutMs: 1000, now: () => clock });
});

afterEach(async () => {
  await server.close();
  rmSync(cwd, { recursive: true, force: true });
});

describe('POST /events y GET /events/{id}', () => {
  it('crea un evento válido y lo deja pending', async () => {
    const res = await post('/events', { prompt: 'di hola' });
    expect(res.status).toBe(201);
    const { id } = await res.json();
    const event = await (await call(`/events/${id}`)).json();
    expect(event).toMatchObject({ id, state: 'pending', prompt: 'di hola', createdAt: 1000 });
  });

  it('rechaza un evento inválido con 400 y no encola nada', async () => {
    expect((await post('/events', { prompt: 5 })).status).toBe(400);
    expect((await post('/events', {})).status).toBe(400);
    expect((await (await call('/health')).json()).pending).toBe(0);
  });

  it('responde 404 a un identificador inexistente', async () => {
    expect((await call('/events/nope')).status).toBe(404);
  });

  it('devuelve el resultado con los tres instantes tras responder', async () => {
    const { id } = await (await post('/events', { prompt: 'x' })).json();
    clock = 1100;
    await post(`/agent/ack/${id}`, {});
    clock = 1300;
    expect((await post(`/events/${id}/reply`, { status: 'done', message: 'listo' })).status).toBe(200);
    expect(await (await call(`/events/${id}`)).json()).toMatchObject({
      state: 'done',
      message: 'listo',
      createdAt: 1000,
      deliveredAt: 1100,
      repliedAt: 1300,
    });
  });

  it('rechaza una segunda respuesta con 409', async () => {
    const { id } = await (await post('/events', { prompt: 'x' })).json();
    await post(`/events/${id}/reply`, { status: 'done' });
    const second = await post(`/events/${id}/reply`, { status: 'error' });
    expect(second.status).toBe(409);
    expect((await (await call(`/events/${id}`)).json()).state).toBe('done');
  });
});

describe('token y acceso local', () => {
  it('responde 401 sin token o con token incorrecto', async () => {
    expect((await call('/health', { token: null })).status).toBe(401);
    expect((await call('/health', { token: 'malo' })).status).toBe(401);
    expect((await post('/events', { prompt: 'x' }, null)).status).toBe(401);
  });

  it('escribe session.json mientras corre y lo borra al cerrar', async () => {
    expect(readSession(cwd)).toMatchObject({ port: server.port, token: server.token, pid: process.pid });
    await server.close();
    expect(existsSync(join(cwd, '.pickprompt', 'session.json'))).toBe(false);
    server = await startServer({ cwd, port: 0 });
  });

  it('no acepta conexiones desde otra interfaz', async () => {
    const external = Object.values(networkInterfaces())
      .flat()
      .find(entry => entry && entry.family === 'IPv4' && !entry.internal);
    if (!external) return;
    await expect(fetch(`http://${external.address}:${server.port}/health`)).rejects.toThrow();
  });
});

describe('/health y timeout', () => {
  it('indica sin agente y con pendientes', async () => {
    await post('/events', { prompt: 'x' });
    expect(await (await call('/health')).json()).toEqual({ ok: true, agentConnected: false, pending: 1 });
  });

  it('marca error por timeout un evento entregado sin respuesta', async () => {
    const { id } = await (await post('/events', { prompt: 'x' })).json();
    await post(`/agent/ack/${id}`, {});
    clock += 5000;
    server.expireNow();
    expect(await (await call(`/events/${id}`)).json()).toMatchObject({ state: 'error', reason: 'timeout' });
  });
});

describe('/stats', () => {
  it('devuelve medianas, máximos y eventos perdidos', async () => {
    const a = (await (await post('/events', { prompt: 'a' })).json()).id;
    await post('/events', { prompt: 'b' });
    clock = 1050;
    await post(`/agent/ack/${a}`, {});
    clock = 1150;
    await post(`/events/${a}/reply`, { status: 'done' });
    const stats = await (await call('/stats')).json();
    expect(stats).toMatchObject({ total: 2, replied: 1, pending: 1, lost: 1 });
    expect(stats.deliveryMs).toEqual({ median: 50, max: 50 });
    expect(stats.roundTripMs).toEqual({ median: 150, max: 150 });
  });
});
