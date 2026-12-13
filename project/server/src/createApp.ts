import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import { Hono } from 'hono';

import { agentController } from './agent/agent.controller';
import type { AgentService } from './agent/agent.service';
import { editorController } from './editor/editor.controller';
import type { EditorService } from './editor/editor.service';
import { elementSourceController } from './element-source/element-source.controller';
import type { ElementSourceService } from './element-source/element-source.service';
import type { EventQueue } from './events/queue/EventQueue';
import { eventsController } from './events/events.controller';
import type { EventsService } from './events/events.service';
import { localCors } from './http/localCors';
import { requireToken } from './http/requireToken';
import { uiController } from './ui/ui.controller';
import { statusController } from './status/status.controller';

interface AppDependencies {
  queue: EventQueue;
  agent: AgentService;
  events: EventsService;
  token: string;
  overlayFile: string;
  elementSource: ElementSourceService;
  editor: EditorService;
}

export const createApp = ({ queue, agent, events, token, overlayFile, elementSource, editor }: AppDependencies) => {
  const app = new Hono();
  app.use('*', localCors);
  uiController(app, token, overlayFile);
  app.use('*', requireToken(token));
  eventsController(app, events);
  elementSourceController(app, elementSource);
  editorController(app, editor);
  statusController(app, queue, agent);
  agentController(app, agent);
  app.notFound(c => c.json({ code: ERROR_CODES.notFound }, 404));
  app.onError((_error, c) => c.json({ code: ERROR_CODES.internal }, 500));
  return app;
};
