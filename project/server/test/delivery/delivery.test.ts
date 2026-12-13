import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { startServer } from '../../src/startServer';

let cwd: string;
let server: Awaited<ReturnType<typeof startServer>>;

const start = async (yaml = '') => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-delivery-'));
  mkdirSync(join(cwd, '.pickprompt'));
  writeFileSync(join(cwd, '.pickprompt/config.yaml'), yaml);
  server = await startServer({ cwd, port: 0, graceMs: 100 });
};

afterEach(async () => {
  await server.close();
  rmSync(cwd, { recursive: true, force: true });
});

const request = (path: string, method = 'GET', body?: unknown) =>
  fetch(`http://localhost:${server.port}${path}`, {
    method,
    headers: { 'x-pickprompt-token': server.token, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

const send = (prompt: string) => request('/events', 'POST', { prompt });
const idOf = async (prompt: string) => (await (await send(prompt)).json()).id as string;
const stateOf = async (id: string) => (await (await request(`/events/${id}`)).json()).state as string;
const reply = (id: string) => request(`/events/${id}/reply`, 'POST', { status: 'done' });

const listen = async () => {
  const controller = new AbortController();
  const response = await request('/agent/stream');
  const reader = response.body!.getReader();
  const received: string[] = [];
  const receive = async (frame: string) => {
    const data = frame.split('\n').find(line => line.startsWith('data: '));
    if (!data) return;
    const event = JSON.parse(data.slice(6));
    received.push(event.prompt);
    await request(`/agent/ack/${event.id}`, 'POST', {});
  };
  controller.signal.addEventListener('abort', () => void reader.cancel());
  void (async () => {
    const decoder = new TextDecoder();
    let buffer = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split('\n\n');
      buffer = frames.pop() ?? '';
      for (const frame of frames) await receive(frame);
    }
  })().catch(() => undefined);
  return { received, stop: () => controller.abort() };
};

describe('entrega de uno en uno', () => {
  it('el siguiente llega al responder el anterior, y de la cola se puede quitar', async () => {
    await start();
    const agent = await listen();
    const first = await idOf('uno');
    await vi.waitFor(async () => expect(await stateOf(first)).toBe('delivered'));
    const second = await idOf('dos');
    const third = await idOf('tres');
    expect(agent.received).toEqual(['uno']);

    expect((await request(`/events/${first}`, 'DELETE')).status).toBe(409);
    expect((await request(`/events/${second}`, 'DELETE')).status).toBe(204);
    await reply(first);
    await vi.waitFor(() => expect(agent.received).toEqual(['uno', 'tres']));
    await vi.waitFor(async () => expect(await stateOf(third)).toBe('delivered'));
    agent.stop();
  });

  it('dejar de esperar da paso al siguiente y la respuesta tardía se acepta', async () => {
    await start();
    const agent = await listen();
    const first = await idOf('uno');
    await idOf('dos');
    await vi.waitFor(async () => expect(await stateOf(first)).toBe('delivered'));
    expect((await request(`/events/${first}/interrupt`, 'POST', {})).status).toBe(204);
    await vi.waitFor(() => expect(agent.received).toEqual(['uno', 'dos']));
    expect(await stateOf(first)).toBe('interrupted');
    expect((await reply(first)).status).toBe(200);
    expect(await stateOf(first)).toBe('done');
    agent.stop();
  });
});

describe('sin oyente', () => {
  it('rechaza el envío y no lo guarda', async () => {
    await start();
    const response = await send('uno');
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ code: 'agent_absent' });
    expect((await (await request('/health')).json()).pending).toBe(0);
  });

  it('con deliverQueued lo guarda hasta que alguien escuche', async () => {
    await start('deliverQueued: true\n');
    expect((await send('uno')).status).toBe(201);
    const agent = await listen();
    await vi.waitFor(() => expect(agent.received).toEqual(['uno']));
    agent.stop();
  });

  it('cubre el re-armado y, pasado el margen, interrumpe lo que quedaba', async () => {
    await start();
    const first = await listen();
    const running = await idOf('uno');
    await vi.waitFor(async () => expect(await stateOf(running)).toBe('delivered'));
    first.stop();
    await new Promise(resolve => setTimeout(resolve, 20));
    const waiting = await idOf('dos');
    expect(await stateOf(waiting)).toBe('pending');

    await vi.waitFor(async () => expect(await stateOf(running)).toBe('interrupted'));
    expect(await stateOf(waiting)).toBe('interrupted');
    expect((await (await request('/health')).json()).agentConnected).toBe(false);
  });
});
