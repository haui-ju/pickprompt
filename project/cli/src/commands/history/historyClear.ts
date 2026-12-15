import { clearHistory } from '@pickprompt/server/clearHistory';

import { CliError } from '../../client/CliError';
import type { Output } from '../../client/Output';
import { clearOptionsSchema } from './clearOptionsSchema';

export const historyClear = (cwd: string, options: unknown, now: number, out: Output) => {
  const parsed = clearOptionsSchema.safeParse(options);
  if (!parsed.success) throw new CliError(`Opción inválida: ${parsed.error.issues[0].message}`);
  const { olderThan, all, dryRun } = parsed.data;
  if (!all && olderThan === undefined) throw new CliError('Indica --older-than <días> o --all.');
  const entries = clearHistory(cwd, { olderThanDays: olderThan, all, dryRun, now });
  out(JSON.stringify({ entries, deleted: !dryRun }));
};
