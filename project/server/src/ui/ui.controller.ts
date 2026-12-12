import { readFile } from 'node:fs/promises';

import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import type { Hono } from 'hono';

import { isLocalOrigin } from '../http/isLocalOrigin';

export const uiController = (app: Hono, token: string, overlayFile: string) => {
  app.get('/overlay.js', async c => {
    const bundle = await readFile(overlayFile, 'utf8').catch(() => undefined);
    if (bundle === undefined) return c.json({ code: ERROR_CODES.notFound }, 404);
    return c.body(bundle, 200, { 'content-type': 'text/javascript' });
  });

  app.get('/handshake', c => {
    if (!isLocalOrigin(c.req.header('origin'))) return c.json({ code: ERROR_CODES.forbiddenOrigin }, 403);
    return c.json({ token });
  });
};
