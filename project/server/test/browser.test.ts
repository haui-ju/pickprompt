import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { WebSocket } from 'ws';

import { startServer } from '../src/startServer';

const LOCAL = 'http://localhost:3000';
let cwd: string;
let server: Awaited<ReturnType<typeof startServer>>;
const sockets: WebSocket[] = [];

const base = () => `http://127.0.0.1:${server.port}`;

const openSocket = (token: string) => {
  const ws = new WebSocket(`ws://127.0.0.1:${server.port}/overlay/socket?token=${token}`);
  const messages: Record<string, unknown>[] = [];
  const queues: Record<string, unknown>[] = [];
  ws.on('message', data => {
    const message = JSON.parse(String(data));
    (message.type === 'queue' ? queues : messages).push(message);
  });
  sockets.push(ws);
  return { ws, messages, queues };
};

const waitFor = async (condition: () => boolean) => {
  for (let i = 0; i < 200 && !condition(); i++) await new Promise(r => setTimeout(r, 10));
  expect(condition()).toBe(true);
};

const startListening = async () => {
  const controller = new AbortController();
  await fetch(`${base()}/agent/stream`, { headers: { 'x-pickprompt-token': server.token }, signal: controller.signal });
  return controller;
};

beforeEach(async () => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-'));
  writeFileSync(join(cwd, 'overlay.js'), 'console.log("overlay")');
  mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
  writeFileSync(join(cwd, '.pickprompt/config.yaml'), 'deliverQueued: true\n');
  server = await startServer({ cwd, port: 0, graceMs: 50, overlayFile: join(cwd, 'overlay.js') });
});

afterEach(async () => {
  sockets.forEach(ws => ws.terminate());
  sockets.length = 0;
  await server.close();
  rmSync(cwd, { recursive: true, force: true });
});

describe('GET /handshake', () => {
  it('entrega el token a un origen local con CORS de ese origen', async () => {
    const res = await fetch(`${base()}/handshake`, { headers: { origin: LOCAL } });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      token: server.token,
      theme: 'system',
      shortcuts: {
        pick: { name: 'Alt+P', signature: '1000KeyP' },
        through: { name: 'Tab', signature: '0000Tab' },
        area: { name: 'Alt+S', signature: '1000KeyS' },
        pause: { name: 'Alt+A', signature: '1000KeyA' },
        markdown: { name: 'Alt+M', signature: '1000KeyM' },
      },
      themeCss: '',
    });
    expect(res.headers.get('access-control-allow-origin')).toBe(LOCAL);
  });

  it('responde 403 a un origen externo sin revelar el token', async () => {
    const res = await fetch(`${base()}/handshake`, { headers: { origin: 'http://evil.com' } });
    expect(res.status).toBe(403);
    expect(await res.text()).not.toContain(server.token);
    expect(res.headers.get('access-control-allow-origin')).toBe('http://evil.com');
  });

  it('responde 403 cuando no hay encabezado Origin', async () => {
    expect((await fetch(`${base()}/handshake`)).status).toBe(403);
  });
});

describe('CORS', () => {
  it('acepta el preflight de un origen local solo para ese origen y el encabezado del token', async () => {
    const res = await fetch(`${base()}/events`, { method: 'OPTIONS', headers: { origin: LOCAL } });
    expect(res.status).toBe(204);
    expect(res.headers.get('access-control-allow-origin')).toBe(LOCAL);
    expect(res.headers.get('access-control-allow-headers')).toContain('x-pickprompt-token');
  });

  it('rechaza el preflight de un origen externo', async () => {
    const res = await fetch(`${base()}/events`, { method: 'OPTIONS', headers: { origin: 'http://evil.com' } });
    expect(res.status).toBe(403);
    expect(res.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('nunca usa el comodín', async () => {
    const res = await fetch(`${base()}/health`, { headers: { origin: LOCAL, 'x-pickprompt-token': server.token } });
    expect(res.headers.get('access-control-allow-origin')).not.toBe('*');
  });
});

describe('rutas con y sin token', () => {
  it('solo /overlay.js y /handshake no exigen token', async () => {
    const open = [
      ['GET', '/overlay.js'],
      ['GET', '/handshake'],
    ];
    const protectedRoutes = [
      ['GET', '/health'],
      ['GET', '/stats'],
      ['POST', '/events'],
      ['GET', '/events/x'],
      ['POST', '/events/x/reply'],
      ['GET', '/agent/stream'],
      ['POST', '/agent/ack/x'],
    ];
    for (const [method, path] of protectedRoutes) {
      expect((await fetch(`${base()}${path}`, { method })).status, `${method} ${path}`).toBe(401);
    }
    for (const [method, path] of open) {
      expect(
        (await fetch(`${base()}${path}`, { method, headers: { origin: LOCAL } })).status,
        `${method} ${path}`,
      ).not.toBe(401);
    }
  });
});

describe('GET /overlay.js', () => {
  it('entrega el bundle como JavaScript sin token y sin contenerlo', async () => {
    const res = await fetch(`${base()}/overlay.js`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('javascript');
    expect(await res.text()).not.toContain(server.token);
  });
});

describe('WebSocket /overlay/socket', () => {
  it('cierra la conexión sin token válido', async () => {
    const { ws } = openSocket('malo');
    const outcome = await new Promise<string>(resolve => {
      ws.on('error', () => resolve('error'));
      ws.on('close', () => resolve('close'));
      ws.on('open', () => resolve('open'));
    });
    expect(outcome).not.toBe('open');
  });

  it('envía el estado inicial del agente al abrir', async () => {
    const { messages } = openSocket(server.token);
    await waitFor(() => messages.length === 1);
    expect(messages[0]).toEqual({ type: 'agent', connected: false });
  });

  it('avisa cuando el oyente aparece y desaparece', async () => {
    const { messages } = openSocket(server.token);
    await waitFor(() => messages.length === 1);
    const controller = await startListening();
    await waitFor(() => messages.length === 2);
    expect(messages[1]).toEqual({ type: 'agent', connected: true });
    controller.abort();
    await waitFor(() => messages.length === 3);
    expect(messages[2]).toEqual({ type: 'agent', connected: false });
  });

  it('empuja la respuesta de un evento', async () => {
    const { messages } = openSocket(server.token);
    await waitFor(() => messages.length === 1);
    const headers = { 'x-pickprompt-token': server.token, 'content-type': 'application/json' };
    const { id } = await (
      await fetch(`${base()}/events`, { method: 'POST', headers, body: JSON.stringify({ prompt: 'hola' }) })
    ).json();
    await fetch(`${base()}/events/${id}/reply`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ status: 'done', message: 'listo' }),
    });
    await waitFor(() => messages.length === 2);
    expect(messages[1]).toMatchObject({ type: 'reply', id, status: 'done', message: 'listo' });
  });
});

describe('actividad de Claude', () => {
  const headers = () => ({ 'x-pickprompt-token': server.token, 'content-type': 'application/json' });
  const post = (path: string, body: unknown) =>
    fetch(`${base()}${path}`, { method: 'POST', headers: headers(), body: JSON.stringify(body) });

  it('solo llega al panel mientras hay un pedido entregado sin responder', async () => {
    const { messages } = openSocket(server.token);
    await waitFor(() => messages.length === 1);
    await post('/agent/activity', { text: 'sin pedido' });
    const { id } = await (await post('/events', { prompt: 'hola' })).json();
    await post(`/agent/ack/${id}`, {});
    expect((await post('/agent/activity', { text: 'Leyendo a.ts' })).status).toBe(204);
    await waitFor(() => messages.length === 2);
    expect(messages[1]).toEqual({ type: 'activity', id, text: 'Leyendo a.ts' });
  });

  it('un aviso de aprobación llega al panel marcado como espera', async () => {
    const { messages } = openSocket(server.token);
    await waitFor(() => messages.length === 1);
    const { id } = await (await post('/events', { prompt: 'hola' })).json();
    await post(`/agent/ack/${id}`, {});
    await post('/agent/activity', { text: 'Editar app/page.tsx', waiting: true });
    await waitFor(() => messages.length === 2);
    expect(messages[1]).toEqual({ type: 'activity', id, text: 'Editar app/page.tsx', waiting: true });
  });
});

describe('cola en el canal en vivo', () => {
  it('se envía al conectar y cada vez que cambia', async () => {
    const overlay = openSocket(server.token);
    await waitFor(() => overlay.queues.length === 1);
    const create = await fetch(`${base()}/events`, {
      method: 'POST',
      headers: { 'x-pickprompt-token': server.token, 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: 'x' }),
    });
    const { id } = await create.json();
    await waitFor(() => overlay.queues.length === 2);
    expect(overlay.queues[1]).toEqual({ type: 'queue', waiting: [id] });
  });
});
