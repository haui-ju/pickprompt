import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import { createMiddleware } from 'hono/factory';

import { corsHeaders } from './corsHeaders';
import { isLocalOrigin } from './isLocalOrigin';

export const localCors = createMiddleware(async (c, next) => {
  const origin = c.req.header('origin');
  const headers = isLocalOrigin(origin) ? corsHeaders(origin) : undefined;
  if (c.req.method === 'OPTIONS') {
    if (!headers) return c.json({ code: ERROR_CODES.forbiddenOrigin }, 403);
    return c.body(null, 204, headers);
  }
  await next();
  Object.entries(headers ?? {}).forEach(([name, value]) => c.res.headers.set(name, value));
});
