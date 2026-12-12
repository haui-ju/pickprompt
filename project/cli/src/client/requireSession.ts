import { readSession } from '@pickprompt/server/readSession';

import { CliError } from './CliError';
import { SERVER_HINT } from './serverHint';

export const requireSession = (cwd: string) => {
  const session = readSession(cwd);
  if (!session) throw new CliError(SERVER_HINT);
  return session;
};
