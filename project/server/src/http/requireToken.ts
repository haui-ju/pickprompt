import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import { TOKEN_HEADER } from '@pickprompt/common/tokenHeader';
import { createMiddleware } from 'hono/factory';

export const requireToken = (token: string) =>
  createMiddleware(async (c, next) => {
    if (c.req.header(TOKEN_HEADER) !== token) return c.json({ code: ERROR_CODES.unauthorized }, 401);
    await next();
  });
