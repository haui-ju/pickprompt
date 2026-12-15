import { CliError } from '../../client/CliError';
import { request } from '../../client/request';
import { requireSession } from '../../client/requireSession';
import { SERVER_HINT } from '../../client/serverHint';

export const stats = async (cwd: string) => {
  const res = await request(requireSession(cwd), '/stats').catch(() => {
    throw new CliError(SERVER_HINT);
  });
  return res.json();
};
