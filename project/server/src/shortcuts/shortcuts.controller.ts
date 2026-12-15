import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import type { Hono } from 'hono';
import { ConfigError } from '../config/ConfigError';
import { shortcutsChangesSchema } from './schema/shortcutsChangesSchema';
import type { ShortcutsService } from './shortcuts.service';

export const shortcutsController = (app: Hono, service: ShortcutsService) => {
  app.get('/shortcuts', c => c.json(service.view()));

  app.put('/shortcuts', async c => {
    const parsed = shortcutsChangesSchema.safeParse(await c.req.json().catch(() => undefined));
    if (!parsed.success) return c.json({ code: ERROR_CODES.invalid, message: parsed.error.issues[0].message }, 400);
    try {
      return c.json(service.save(parsed.data));
    } catch (error) {
      if (!(error instanceof ConfigError)) throw error;
      return c.json({ code: ERROR_CODES.invalid, message: error.message }, 400);
    }
  });

  app.delete('/shortcuts', c => c.json(service.reset()));
};
