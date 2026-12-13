import { randomBytes } from 'node:crypto';
import type { Server } from 'node:http';
import { fileURLToPath } from 'node:url';

import { createAdaptorServer } from '@hono/node-server';
import launchEditor from 'launch-editor';

import { AgentService } from './agent/agent.service';
import { readConfiguredPort } from './config/readConfiguredPort';
import { createApp } from './createApp';
import { EditorService, type LaunchEditor } from './editor/editor.service';
import { ElementSourceService } from './element-source/element-source.service';
import { EventQueue } from './events/queue/EventQueue';
import { EventsService } from './events/events.service';
import { UiService } from './ui/ui.service';
import { removeSession } from './session/removeSession';
import { writeSession } from './session/writeSession';

export interface ServerOptions {
  cwd: string;
  port?: number;
  timeoutMs?: number;
  now?: () => number;
  overlayFile?: string;
  launch?: LaunchEditor;
}

const DEFAULT_OVERLAY_FILE = fileURLToPath(new URL('../../ui/dist/overlay.js', import.meta.url));

export const startServer = async ({
  cwd,
  port,
  timeoutMs = 60_000,
  now = Date.now,
  overlayFile = DEFAULT_OVERLAY_FILE,
  launch = launchEditor,
}: ServerOptions) => {
  const queue = new EventQueue();
  const token = randomBytes(24).toString('hex');
  const ui: UiService = new UiService(token, () => agent.connected);
  const agent = new AgentService(queue, now, () => ui.announceAgent());
  const events = new EventsService(queue, agent, ui, now, timeoutMs);
  const expireEvents = () => events.expire();

  const elementSource = new ElementSourceService(cwd, fetch);

  const editor = new EditorService(cwd, launch);

  const app = createApp({ queue, agent, events, token, overlayFile, elementSource, editor });
  const server = createAdaptorServer({ fetch: app.fetch, overrideGlobalObjects: false }) as Server;
  server.on('upgrade', (req, socket, head) => ui.upgrade(req, socket, head));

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
        agent.close();
        ui.close();
        removeSession(cwd);
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
};
