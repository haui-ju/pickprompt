import type { IncomingMessage } from 'node:http';
import type { Duplex } from 'node:stream';

import type { Activity } from '@pickprompt/common/activity';
import { OVERLAY_SOCKET_PATH } from '@pickprompt/common/overlaySocketPath';
import type { PromptEvent } from '@pickprompt/common/promptEvent';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';
import type { ServerMessage } from '@pickprompt/common/serverMessage';
import { WebSocketServer, type WebSocket } from 'ws';

export class UiService {
  private readonly wss = new WebSocketServer({ noServer: true });

  constructor(
    readonly token: string,
    private readonly isAgentConnected: () => boolean,
  ) {}

  upgrade(req: IncomingMessage, socket: Duplex, head: Buffer) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (url.pathname !== OVERLAY_SOCKET_PATH || url.searchParams.get('token') !== this.token) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }
    this.wss.handleUpgrade(req, socket, head, ws => {
      ws.send(JSON.stringify(this.agentMessage()));
    });
  }

  announceAgent() {
    this.broadcast(this.agentMessage());
  }

  announceActivity(id: string, activity: Activity) {
    this.broadcast({ type: 'activity', id, ...activity });
  }

  announceReply(event: PromptEvent) {
    this.broadcast({
      type: 'reply',
      id: event.id,
      status: event.state as ReplyStatus,
      message: event.message ?? event.reason,
      blocks: event.blocks,
    });
  }

  private agentMessage(): ServerMessage {
    return { type: 'agent', connected: this.isAgentConnected() };
  }

  private broadcast(message: ServerMessage) {
    const data = JSON.stringify(message);
    this.wss.clients.forEach((client: WebSocket) => client.send(data));
  }

  close() {
    this.wss.clients.forEach(client => client.terminate());
    this.wss.close();
  }
}
