import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import { THEMES } from '@pickprompt/common/theme';
import type { Hono } from 'hono';
import { z } from 'zod';

import { saveTheme } from './saveTheme';

const themeSchema = z.object({ theme: z.enum(THEMES) });

export const configController = (app: Hono, cwd: string) => {
  app.put('/theme', async c => {
    const parsed = themeSchema.safeParse(await c.req.json().catch(() => undefined));
    if (!parsed.success) return c.json({ code: ERROR_CODES.invalid, issues: parsed.error.issues }, 400);
    saveTheme(cwd, parsed.data.theme);
    return c.body(null, 204);
  });
};
