import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { fileURLToPath } from 'node:url';

import { corsHeaders } from './http/corsHeaders';
import { isLocalOrigin } from './http/isLocalOrigin';
import { OverlaySockets } from './http/OverlaySockets';

import { ERROR_CODES, newEventSchema, replySchema, type PromptEvent } from './protocol';
import { EventQueue, QueueError } from './queue';
import { readConfiguredPort, removeSession, writeSession } from './session';

export interface ServerOptions {
  cwd: string;
  port?: number;
  timeoutMs?: number;
  now?: () => number;
  overlayFile?: string;
}

const DEFAULT_OVERLAY_FILE = fileURLToPath(new URL('../../overlay/dist/overlay.js', import.meta.url));

const view = (event: PromptEvent) => ({ ...event });

export const startServer = async ({
  cwd,
  port,
  timeoutMs = 60_000,
  now = Date.now,
  overlayFile = DEFAULT_OVERLAY_FILE,
}: ServerOptions) => {
  const queue = new EventQueue();
  const token = randomBytes(24).toString('hex');
  let listener: { res: ServerResponse; sent: Set<string> } | undefined;
  const sockets = new OverlaySockets(token, () => ({ type: 'agent', connected: !!listener }));

  const announceReply = (event: PromptEvent) =>
    sockets.broadcast({ type: 'reply', id: event.id, status: event.state, message: event.message ?? event.reason });

  const expireEvents = () => queue.expire(now(), timeoutMs).forEach(announceReply);

  const setListener = (next: typeof listener) => {
    listener = next;
    sockets.broadcast({ type: 'agent', connected: !!listener });
  };

  const send = (res: ServerResponse, status: number, body: unknown) => {
    res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
  };

  const readBody = (req: IncomingMessage) =>
    new Promise<unknown>(resolve => {
      let raw = '';
      req.on('data', chunk => (raw += chunk));
      req.on('end', () => {
        try {
          resolve(JSON.parse(raw));
        } catch {
          resolve(undefined);
        }
      });
    });

  const push = (event: PromptEvent) => {
    if (!listener || listener.sent.has(event.id)) return;
    listener.sent.add(event.id);
    listener.res.write(`event: prompt\ndata: ${JSON.stringify(view(event))}\n\n`);
  };

  const handle = async (req: IncomingMessage, res: ServerResponse) => {
    const origin = req.headers.origin;
    if (isLocalOrigin(origin)) {
      Object.entries(corsHeaders(origin)).forEach(([name, value]) => res.setHeader(name, value));
    }
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const path = url.pathname;
    const method = req.method;

    if (method === 'OPTIONS') {
      if (!isLocalOrigin(origin)) return send(res, 403, { code: ERROR_CODES.forbiddenOrigin });
      return void res.writeHead(204).end();
    }

    if (method === 'GET' && path === '/overlay.js') {
      const bundle = await readFile(overlayFile).catch(() => undefined);
      if (!bundle) return send(res, 404, { code: ERROR_CODES.notFound });
      return void res.writeHead(200, { 'content-type': 'text/javascript' }).end(bundle);
    }

    if (method === 'GET' && path === '/handshake') {
      if (!isLocalOrigin(origin)) return send(res, 403, { code: ERROR_CODES.forbiddenOrigin });
      return send(res, 200, { token });
    }

    if (req.headers['x-pickprompt-token'] !== token) {
      return send(res, 401, { code: ERROR_CODES.unauthorized });
    }

    if (method === 'POST' && path === '/events') {
      const parsed = newEventSchema.safeParse(await readBody(req));
      if (!parsed.success) {
        return send(res, 400, { code: ERROR_CODES.invalid, issues: parsed.error.issues });
      }
      const event = queue.create(parsed.data, now());
      push(event);
      return send(res, 201, { id: event.id });
    }

    const eventMatch = path.match(/^\/events\/([^/]+)(\/reply)?$/);
    if (eventMatch) {
      const event = queue.get(eventMatch[1]);
      if (!event) return send(res, 404, { code: ERROR_CODES.notFound });
      if (method === 'GET' && !eventMatch[2]) return send(res, 200, view(event));
      if (method === 'POST' && eventMatch[2]) {
        const parsed = replySchema.safeParse(await readBody(req));
        if (!parsed.success) {
          return send(res, 400, { code: ERROR_CODES.invalid, issues: parsed.error.issues });
        }
        try {
          const replied = queue.reply(event.id, parsed.data, now());
          announceReply(replied);
          return send(res, 200, view(replied));
        } catch (error) {
          if (error instanceof QueueError && error.code === 'already_answered') {
            return send(res, 409, { code: ERROR_CODES.alreadyAnswered });
          }
          throw error;
        }
      }
    }

    if (method === 'GET' && path === '/health') {
      return send(res, 200, { ok: true, agentConnected: !!listener, pending: queue.pending().length });
    }

    if (method === 'GET' && path === '/stats') return send(res, 200, queue.stats());

    if (method === 'GET' && path === '/agent/stream') {
      if (listener && !url.searchParams.has('takeover')) {
        return send(res, 409, { code: ERROR_CODES.alreadyListening });
      }
      listener?.res.end();
      const current = { res, sent: new Set<string>() };
      setListener(current);
      res.writeHead(200, {
        'content-type': 'text/event-stream',
        'cache-control': 'no-cache',
        connection: 'keep-alive',
      });
      res.write(': ok\n\n');
      req.on('close', () => {
        if (listener === current) setListener(undefined);
      });
      queue.pending().forEach(push);
      return;
    }

    const ackMatch = path.match(/^\/agent\/ack\/([^/]+)$/);
    if (method === 'POST' && ackMatch) {
      try {
        return send(res, 200, view(queue.markDelivered(ackMatch[1], now())));
      } catch {
        return send(res, 404, { code: ERROR_CODES.notFound });
      }
    }

    send(res, 404, { code: ERROR_CODES.notFound });
  };

  const server = createServer((req, res) => {
    handle(req, res).catch(() => send(res, 500, { code: 'internal_error' }));
  });

  server.on('upgrade', (req, socket, head) => sockets.upgrade(req, socket, head));

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(port ?? readConfiguredPort(cwd), '127.0.0.1', resolve);
  });

  const address = server.address();
  const boundPort = typeof address === 'object' && address ? address.port : 0;
  writeSession(cwd, { port: boundPort, token, pid: process.pid });

  const timer = setInterval(expireEvents, Math.min(1000, timeoutMs));
  timer.unref();

  return {
    port: boundPort,
    token,
    expireNow: expireEvents,
    close: () =>
      new Promise<void>(resolve => {
        clearInterval(timer);
        listener?.res.end();
        sockets.close();
        removeSession(cwd);
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
};
