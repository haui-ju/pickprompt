import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import { FAILED_STATES } from '@pickprompt/common/historyView';
import type { Hono } from 'hono';
import { z } from 'zod';

import type { EventsService } from '../events/events.service';
import type { HistoryService } from './history.service';

const MAX_LIMIT = 100;

const querySchema = z.object({
  types: z
    .string()
    .optional()
    .transform(value => value?.split(',').filter(Boolean)),
  failed: z
    .string()
    .optional()
    .transform(value => value === '1'),
  q: z.string().optional(),
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(MAX_LIMIT).default(20),
});

export const historyController = (app: Hono, history: HistoryService, events: EventsService) => {
  app.get('/history', c => {
    const parsed = querySchema.safeParse(c.req.query());
    if (!parsed.success) return c.json({ code: ERROR_CODES.invalid }, 400);
    const { q, ...page } = parsed.data;
    return c.json(history.list({ ...page, text: q }));
  });

  app.get('/history/:id', c => {
    const entry = history.find(c.req.param('id'));
    if (!entry) return c.json({ code: ERROR_CODES.notFound }, 404);
    return c.json(entry);
  });

  app.post('/history/:id/rerun', c => {
    const entry = history.find(c.req.param('id'));
    if (!entry) return c.json({ code: ERROR_CODES.notFound }, 404);
    if (!FAILED_STATES.includes(entry.state)) return c.json({ code: ERROR_CODES.notRerunnable }, 409);
    const event = events.rerun(entry);
    if (!event) return c.json({ code: ERROR_CODES.agentAbsent }, 409);
    return c.json({ id: event.id }, 201);
  });
};
