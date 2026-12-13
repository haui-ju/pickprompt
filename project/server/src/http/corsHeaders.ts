import { TOKEN_HEADER } from '@pickprompt/common/tokenHeader';

export const corsHeaders = (origin: string) => ({
  'access-control-allow-origin': origin,
  'access-control-allow-headers': `content-type, ${TOKEN_HEADER}`,
  'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS',
  vary: 'Origin',
});
