export const corsHeaders = (origin: string) => ({
  'access-control-allow-origin': origin,
  'access-control-allow-headers': 'content-type, x-pickprompt-token',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  vary: 'Origin',
});
