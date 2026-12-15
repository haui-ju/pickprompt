import { randomBytes } from 'node:crypto';
import type { Server } from 'node:http';
import { fileURLToPath } from 'node:url';

import { createAdaptorServer } from '@hono/node-server';
import launchEditor from 'launch-editor';

import { AgentService } from './agent/agent.service';
import { readConfig } from './config/readConfig';
import { createApp } from './createApp';
import { createOriginMatcher } from './http/createOriginMatcher';
import { isLocalOrigin } from './http/isLocalOrigin';
import { EditorService, type LaunchEditor } from './editor/editor.service';
import { ElementSourceService } from './element-source/element-source.service';
import { HistoryService } from './history/history.service';
import { interruptStale } from './history/lifecycle/interruptStale';
import { scheduleRetention } from './history/lifecycle/scheduleRetention';
import { EventQueue } from './events/queue/EventQueue';
import { EventsService } from './events/events.service';
import { ShortcutsService } from './shortcuts/shortcuts.service';
import { DEFAULT_PICK } from './shortcuts/schema/defaultShortcuts';
import { readThemeCss } from './theme/readThemeCss';
import { TemplatesService } from './templates/templates.service';
import { UiService } from './ui/ui.service';
import { removeSession } from './session/removeSession';
import { writeSession } from './session/writeSession';

interface ServerOptions {
  cwd: string;
  port?: number;
  graceMs?: number;
  now?: () => number;
  overlayFile?: string;
  launch?: LaunchEditor;
}

const DEFAULT_OVERLAY_FILE = fileURLToPath(new URL('../../ui/dist/overlay.js', import.meta.url));

export const startServer = async ({
  cwd,
  port,
  graceMs = 15_000,
  now = Date.now,
  overlayFile = DEFAULT_OVERLAY_FILE,
  launch = launchEditor,
}: ServerOptions) => {
  const config = readConfig(cwd);
  const shortcuts = new ShortcutsService(cwd);
  const { name: pick, signature } = shortcuts.view().pick;
  const loaderPrefix = pick === DEFAULT_PICK ? '' : `window.__ppKey=${JSON.stringify(signature)};`;
  const listed = createOriginMatcher(config.origins.filter(origin => origin !== '*'));
  const isReadable = (origin: string) => isLocalOrigin(origin) || listed(origin);
  const queue = new EventQueue();
  const token = randomBytes(24).toString('hex');
  const ui: UiService = new UiService(
    token,
    () => agent.connected,
    () => events.snapshot(),
  );
  const agent: AgentService = new AgentService(queue, now, graceMs, {
    presence: () => ui.announceAgent(),
    delivered: () => ui.announceQueue(),
    lost: () => events.agentLost(),
  });
  const templates = new TemplatesService(cwd);
  interruptStale(cwd);
  const history = new HistoryService(cwd, now);
  const events: EventsService = new EventsService(queue, agent, ui, templates, now, config.deliverQueued, history);

  const elementSource = new ElementSourceService(cwd, fetch, isReadable);

  const editor = new EditorService(cwd, launch);

  const app = createApp({
    queue,
    agent,
    events,
    token,
    overlayFile,
    elementSource,
    editor,
    templates,
    history,
    cwd,
    origins: config.origins,
    readTheme: () => readConfig(cwd).theme,
    loaderPrefix,
    shortcuts,
    readThemeCss: () => readThemeCss(cwd, readConfig(cwd).look),
  });
  const server = createAdaptorServer({ fetch: app.fetch, overrideGlobalObjects: false }) as Server;
  server.on('upgrade', (req, socket, head) => ui.upgrade(req, socket, head));

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(port ?? config.port, '127.0.0.1', resolve);
  });

  const address = server.address();
  const boundPort = typeof address === 'object' && address ? address.port : 0;
  writeSession(cwd, { port: boundPort, token, pid: process.pid });
  const stopRetention = scheduleRetention(cwd, config.history.retentionDays, now);

  return {
    port: boundPort,
    token,
    origins: config.origins,
    close: () =>
      new Promise<void>(resolve => {
        stopRetention();
        agent.close();
        ui.close();
        removeSession(cwd);
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
};
