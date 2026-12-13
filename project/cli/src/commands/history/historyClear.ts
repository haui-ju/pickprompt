import { clearHistory } from '@pickprompt/server/clearHistory';

import { CliError } from '../../client/CliError';
import { clearOptionsSchema } from './historyOptionsSchema';

export const historyClear = (cwd: string, options: unknown, now: number, out: (line: string) => void = console.log) => {
  const parsed = clearOptionsSchema.safeParse(options);
  if (!parsed.success) throw new CliError(`Opción inválida: ${parsed.error.issues[0].message}`);
  const { olderThan, all, dryRun } = parsed.data;
  if (!all && olderThan === undefined) throw new CliError('Indica --older-than <días> o --all.');
  const entries = clearHistory(cwd, { olderThanDays: olderThan, all, dryRun, now });
  out(JSON.stringify({ entries, deleted: !dryRun }));
};
