import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import type { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';

import type { TemplatesService } from '../templates/templates.service';
import type { AgentService } from './agent.service';

export const agentController = (app: Hono, agent: AgentService, templates: TemplatesService) => {
  app.get('/agent/stream', c => {
    if (agent.listening && c.req.query('takeover') === undefined) {
      return c.json({ code: ERROR_CODES.alreadyListening }, 409);
    }
    return streamSSE(
      c,
      stream =>
        new Promise<void>(resolve => {
          void stream.write(': ok\n\n');
          const detach = agent.attach({
            send: event => {
              const model = templates.modelFor(event.template);
              const data = JSON.stringify({ ...event, rules: templates.rulesFor(event.template), model });
              void stream.writeSSE({ event: 'prompt', data });
            },
            close: resolve,
          });
          stream.onAbort(() => {
            detach();
            resolve();
          });
        }),
    );
  });

  app.post('/agent/ack/:id', c => {
    const event = agent.acknowledge(c.req.param('id'));
    if (!event) return c.json({ code: ERROR_CODES.notFound }, 404);
    return c.json(event);
  });
};
