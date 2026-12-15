import { readEntries } from '@pickprompt/server/readEntries';
import { searchHistory } from '@pickprompt/server/searchHistory';

import { CliError } from '../../client/CliError';
import type { Output } from '../../client/Output';
import { searchOptionsSchema } from './searchOptionsSchema';

export const history = (cwd: string, options: unknown, out: Output) => {
  const parsed = searchOptionsSchema.safeParse(options);
  if (!parsed.success) throw new CliError(`Opción inválida: ${parsed.error.issues[0].message}`);
  searchHistory(cwd, readEntries(cwd), parsed.data).forEach(line => out(JSON.stringify(line)));
};
