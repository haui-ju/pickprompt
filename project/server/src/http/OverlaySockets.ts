import type { IncomingMessage } from 'node:http';
import type { Duplex } from 'node:stream';

import { WebSocketServer, type WebSocket } from 'ws';

export const OVERLAY_SOCKET_PATH = '/overlay/socket';

export class OverlaySockets {
  private readonly wss = new WebSocketServer({ noServer: true });

  constructor(
    private readonly token: string,
    private readonly initialMessage: () => unknown,
  ) {}

  upgrade(req: IncomingMessage, socket: Duplex, head: Buffer) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (url.pathname !== OVERLAY_SOCKET_PATH || url.searchParams.get('token') !== this.token) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }
    this.wss.handleUpgrade(req, socket, head, ws => {
      ws.send(JSON.stringify(this.initialMessage()));
    });
  }

  broadcast(message: unknown) {
    const data = JSON.stringify(message);
    this.wss.clients.forEach((client: WebSocket) => client.send(data));
  }

  close() {
    this.wss.clients.forEach(client => client.terminate());
    this.wss.close();
  }
}
