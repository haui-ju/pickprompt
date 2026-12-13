import { readFile } from 'node:fs/promises';

import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import type { Theme } from '@pickprompt/common/theme';
import type { Hono } from 'hono';

import { corsHeaders } from '../http/corsHeaders';
import type { createOriginMatcher } from '../http/createOriginMatcher';

export interface UiControllerOptions {
  token: string;
  overlayFile: string;
  isAllowed: ReturnType<typeof createOriginMatcher>;
  readTheme: () => Theme;
}

export const uiController = (app: Hono, { token, overlayFile, isAllowed, readTheme }: UiControllerOptions) => {
  app.get('/overlay.js', async c => {
    const bundle = await readFile(overlayFile, 'utf8').catch(() => undefined);
    if (bundle === undefined) return c.json({ code: ERROR_CODES.notFound }, 404);
    return c.body(bundle, 200, { 'content-type': 'text/javascript' });
  });

  app.get('/handshake', c => {
    const origin = c.req.header('origin');
    if (isAllowed(origin)) return c.json({ token, theme: readTheme() });
    const headers = origin ? corsHeaders(origin) : {};
    return c.json({ code: ERROR_CODES.forbiddenOrigin, origin }, 403, headers);
  });
};
