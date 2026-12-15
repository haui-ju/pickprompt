import { describe, expect, it } from 'vitest';

import { Connection, type SocketLike } from '../../../src/lib/connection/Connection';
import type { ServerMessage } from '@pickprompt/common/serverMessage';

class FakeSocket implements SocketLike {
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: (() => void) | null = null;
  constructor(readonly url: string) {}
  close() {}
}

const setup = (tokens: string[]) => {
  const sockets: FakeSocket[] = [];
  const delays: number[] = [];
  const pending: (() => void)[] = [];
  const messages: ServerMessage[] = [];
  let reconnected = 0;
  let handshakes = 0;
  const fetchFn = (async () => {
    const token = tokens[Math.min(handshakes++, tokens.length - 1)];
    return new Response(JSON.stringify({ token }), { status: 200 });
  }) as typeof fetch;
  const connection = new Connection({
    baseUrl: 'http://localhost:4300',
    fetchFn,
    createSocket: url => {
      const socket = new FakeSocket(url);
      sockets.push(socket);
      return socket;
    },
    schedule: (callback, delay) => {
      delays.push(delay);
      pending.push(callback);
    },
    onMessage: message => messages.push(message),
    onReconnected: () => reconnected++,
  });
  return { connection, sockets, delays, pending, messages, reconnected: () => reconnected };
};

describe('Connection', () => {
  it('abre el WebSocket con el token del handshake y entrega los mensajes del servidor', async () => {
    const { connection, sockets, messages } = setup(['t1']);
    await connection.start();
    expect(sockets[0].url).toBe('ws://localhost:4300/overlay/socket?token=t1');
    sockets[0].onopen?.();
    sockets[0].onmessage?.({ data: JSON.stringify({ type: 'agent', connected: true }) });
    sockets[0].onmessage?.({ data: 'basura' });
    expect(messages).toEqual([{ type: 'agent', connected: true }]);
  });

  it('reintenta con espera creciente, renegocia el token y avisa de la reconexión', async () => {
    const { connection, sockets, delays, pending, reconnected } = setup(['t1', 't2', 't3']);
    await connection.start();
    sockets[0].onopen?.();
    expect(reconnected()).toBe(0);

    sockets[0].onclose?.();
    expect(delays).toEqual([500]);
    pending.shift()?.();
    await new Promise(r => setTimeout(r, 0));
    expect(sockets[1].url).toContain('token=t2');

    sockets[1].onclose?.();
    expect(delays).toEqual([500, 1000]);
    pending.shift()?.();
    await new Promise(r => setTimeout(r, 0));
    expect(sockets[2].url).toContain('token=t3');

    sockets[2].onopen?.();
    expect(reconnected()).toBe(1);
    sockets[2].onclose?.();
    expect(delays.at(-1)).toBe(500);
  });

  it('avisa del tema guardado y del origen rechazado', async () => {
    const themes: string[] = [];
    const rejected: string[] = [];
    const respond = (status: number, body: object) =>
      new Connection({
        baseUrl: 'http://localhost:4300',
        onMessage: () => {},
        onTheme: theme => themes.push(theme),
        onRejected: origin => rejected.push(origin),
        fetchFn: async () => new Response(JSON.stringify(body), { status }),
        createSocket: () => ({ onopen: null, onmessage: null, onclose: null, close: () => {} }),
        schedule: () => {},
      }).start();
    await respond(200, { token: 't', theme: 'dark' });
    await respond(403, { code: 'forbidden_origin', origin: 'http://mi-app.test' });
    expect(themes).toEqual(['dark']);
    expect(rejected).toEqual(['http://mi-app.test']);
  });

  it('reintenta cuando el servidor no responde al handshake', async () => {
    const delays: number[] = [];
    const connection = new Connection({
      baseUrl: 'http://localhost:4300',
      fetchFn: (async () => {
        throw new TypeError('fetch failed');
      }) as typeof fetch,
      schedule: (_callback, delay) => delays.push(delay),
      onMessage: () => {},
    });
    await connection.start();
    expect(delays).toEqual([500]);
  });

  it('no reintenta tras stop', async () => {
    const { connection, sockets, delays } = setup(['t1']);
    await connection.start();
    connection.stop();
    sockets[0].onclose?.();
    expect(delays).toEqual([]);
  });
});
