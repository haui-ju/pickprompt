import { readSession, type Session } from '@pickprompt/server';

export class CliError extends Error {}

export const SERVER_HINT = 'No hay un servidor de pickprompt en marcha. Arráncalo con: pnpm exec pickprompt serve';

export const requireSession = (cwd: string) => {
  const session = readSession(cwd);
  if (!session) throw new CliError(SERVER_HINT);
  return session;
};

export const request = (session: Session, path: string, init: RequestInit = {}) =>
  fetch(`http://127.0.0.1:${session.port}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', 'x-pickprompt-token': session.token },
  });
