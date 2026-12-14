import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import { Hono } from 'hono';

import { agentController } from './agent/agent.controller';
import type { AgentService } from './agent/agent.service';
import { configController } from './config/config.controller';
import type { Config } from './config/configSchema';
import { historyController } from './history/history.controller';
import type { HistoryService } from './history/history.service';
import { editorController } from './editor/editor.controller';
import type { EditorService } from './editor/editor.service';
import { elementSourceController } from './element-source/element-source.controller';
import type { ElementSourceService } from './element-source/element-source.service';
import type { EventQueue } from './events/queue/EventQueue';
import { eventsController } from './events/events.controller';
import type { EventsService } from './events/events.service';
import { createOriginMatcher } from './http/createOriginMatcher';
import { originCors } from './http/originCors';
import { requireToken } from './http/requireToken';
import { shortcutsController } from './shortcuts/shortcuts.controller';
import type { ShortcutsService } from './shortcuts/shortcuts.service';
import { templatesController } from './templates/templates.controller';
import type { TemplatesService } from './templates/templates.service';
import { uiController } from './ui/ui.controller';
import { statusController } from './status/status.controller';

interface AppDependencies {
  queue: EventQueue;
  agent: AgentService;
  events: EventsService;
  token: string;
  overlayFile: string;
  cwd: string;
  origins: string[];
  readTheme: () => Config['theme'];
  loaderPrefix: string;
  shortcuts: ShortcutsService;
  readThemeCss: () => string;
  elementSource: ElementSourceService;
  editor: EditorService;
  templates: TemplatesService;
  history: HistoryService;
}

export const createApp = ({
  queue,
  agent,
  events,
  token,
  overlayFile,
  elementSource,
  editor,
  cwd,
  origins,
  readTheme,
  loaderPrefix,
  shortcuts,
  readThemeCss,
  templates,
  history,
}: AppDependencies) => {
  const app = new Hono();
  const isAllowed = createOriginMatcher(origins);
  app.use('*', originCors(isAllowed));
  uiController(app, {
    token,
    overlayFile,
    isAllowed,
    readTheme,
    loaderPrefix,
    shortcuts: () => shortcuts.view(),
    readThemeCss,
  });
  app.use('*', requireToken(token));
  eventsController(app, events);
  elementSourceController(app, elementSource);
  editorController(app, editor);
  configController(app, cwd);
  shortcutsController(app, shortcuts);
  statusController(app, queue, agent);
  agentController(app, agent, templates);
  templatesController(app, templates);
  historyController(app, history, events);
  app.notFound(c => c.json({ code: ERROR_CODES.notFound }, 404));
  app.onError((_error, c) => c.json({ code: ERROR_CODES.internal }, 500));
  return app;
};
