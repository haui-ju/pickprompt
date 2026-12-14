import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import type { ShortcutsView } from '@pickprompt/common/shortcutKeys';
import type { Theme } from '@pickprompt/common/theme';
import type { Context, Hono } from 'hono';

import { corsHeaders } from '../http/corsHeaders';
import type { createOriginMatcher } from '../http/createOriginMatcher';

export interface UiControllerOptions {
  token: string;
  overlayFile: string;
  isAllowed: ReturnType<typeof createOriginMatcher>;
  readTheme: () => Theme;
  loaderPrefix: string;
  shortcuts: () => ShortcutsView;
  readThemeCss: () => string;
}

const BUNDLES = ['capture', 'dialogs', 'selection', 'pause', 'markdown'];

export const uiController = (app: Hono, options: UiControllerOptions) => {
  const { token, overlayFile, isAllowed, readTheme, loaderPrefix, shortcuts, readThemeCss } = options;
  const serve = async (c: Context, file: string, prefix = '') => {
    const bundle = await readFile(file, 'utf8').catch(() => undefined);
    if (bundle === undefined) return c.json({ code: ERROR_CODES.notFound }, 404);
    return c.body(prefix + bundle, 200, { 'content-type': 'text/javascript' });
  };

  app.get('/overlay.js', c => serve(c, overlayFile, loaderPrefix));
  app.get('/app.js', c => serve(c, join(dirname(overlayFile), 'app.js')));
  BUNDLES.forEach(name => app.get(`/${name}.js`, c => serve(c, join(dirname(overlayFile), `${name}.js`))));

  app.get('/handshake', c => {
    const origin = c.req.header('origin');
    if (isAllowed(origin))
      return c.json({ token, theme: readTheme(), shortcuts: shortcuts(), themeCss: readThemeCss() });
    const headers = origin ? corsHeaders(origin) : {};
    return c.json({ code: ERROR_CODES.forbiddenOrigin, origin }, 403, headers);
  });
};
