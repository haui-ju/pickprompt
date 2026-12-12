import { TOKEN_HEADER } from '@pickprompt/common/tokenHeader';
import type { Session } from '@pickprompt/server/readSession';

export const request = (session: Session, path: string, init: RequestInit = {}) =>
  fetch(`http://127.0.0.1:${session.port}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', [TOKEN_HEADER]: session.token },
  });
