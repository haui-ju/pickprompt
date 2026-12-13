import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import type { Hono } from 'hono';
import { z } from 'zod';

import type { EditorService } from './editor.service';

const openSchema = z.object({ file: z.string().min(1).max(4096), line: z.number().int().positive().optional() });

const HTTP_STATUS = { opened: 200, not_found: 404, no_editor: 502 } as const;

export const editorController = (app: Hono, editor: EditorService) => {
  app.post('/open', async c => {
    const parsed = openSchema.safeParse(await c.req.json().catch(() => undefined));
    if (!parsed.success) return c.json({ code: ERROR_CODES.invalid, issues: parsed.error.issues }, 400);
    const outcome = await editor.open(parsed.data.file, parsed.data.line);
    return c.json({ outcome }, HTTP_STATUS[outcome]);
  });
};
