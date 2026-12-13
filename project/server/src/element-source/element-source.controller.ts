import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import { rawFrameSchema } from '@pickprompt/common/rawFrameSchema';
import type { Hono } from 'hono';
import { z } from 'zod';

import type { ElementSourceService } from './element-source.service';

const locateSchema = z.object({ frames: z.array(rawFrameSchema).min(1).max(16) });

export const elementSourceController = (app: Hono, elementSource: ElementSourceService) => {
  app.post('/locate', async c => {
    const parsed = locateSchema.safeParse(await c.req.json().catch(() => undefined));
    if (!parsed.success) return c.json({ code: ERROR_CODES.invalid, issues: parsed.error.issues }, 400);
    const source = await elementSource.locate(parsed.data.frames, c.req.header('origin'));
    return c.json({ source });
  });
};
