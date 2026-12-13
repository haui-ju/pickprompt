import { activitySchema } from '@pickprompt/common/activity';
import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import { newEventSchema } from '@pickprompt/common/newEventSchema';
import { replySchema } from '@pickprompt/common/replySchema';
import type { Context, Hono } from 'hono';

import type { EventsService } from './events.service';

const readBody = (c: Context) => c.req.json().catch(() => undefined);

export const eventsController = (app: Hono, events: EventsService) => {
  app.post('/events', async c => {
    const parsed = newEventSchema.safeParse(await readBody(c));
    if (!parsed.success) return c.json({ code: ERROR_CODES.invalid, issues: parsed.error.issues }, 400);
    const event = events.create(parsed.data);
    if (!event) return c.json({ code: ERROR_CODES.agentAbsent }, 409);
    return c.json({ id: event.id }, 201);
  });

  app.post('/agent/activity', async c => {
    const parsed = activitySchema.safeParse(await readBody(c));
    if (!parsed.success) return c.json({ code: ERROR_CODES.invalid, issues: parsed.error.issues }, 400);
    events.report(parsed.data);
    return c.body(null, 204);
  });

  app.get('/events/:id', c => {
    const event = events.find(c.req.param('id'));
    if (!event) return c.json({ code: ERROR_CODES.notFound }, 404);
    return c.json(event);
  });

  app.delete('/events/:id', c => {
    if (!events.remove(c.req.param('id'))) return c.json({ code: ERROR_CODES.notQueued }, 409);
    return c.body(null, 204);
  });

  app.post('/events/:id/interrupt', c => {
    if (!events.interrupt(c.req.param('id'))) return c.json({ code: ERROR_CODES.notQueued }, 409);
    return c.body(null, 204);
  });

  app.post('/events/:id/reply', async c => {
    const id = c.req.param('id');
    if (!events.find(id)) return c.json({ code: ERROR_CODES.notFound }, 404);
    const parsed = replySchema.safeParse(await readBody(c));
    if (!parsed.success) return c.json({ code: ERROR_CODES.invalid, issues: parsed.error.issues }, 400);
    const replied = events.reply(id, parsed.data);
    if (!replied) return c.json({ code: ERROR_CODES.alreadyAnswered }, 409);
    return c.json(replied);
  });
};
