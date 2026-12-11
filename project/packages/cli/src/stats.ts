import { CliError, request, requireSession, SERVER_HINT } from './client';

export const stats = async (cwd: string) => {
  const res = await request(requireSession(cwd), '/stats').catch(() => {
    throw new CliError(SERVER_HINT);
  });
  return res.json();
};
