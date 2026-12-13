import { readEntries } from '@pickprompt/server/readEntries';
import { searchHistory } from '@pickprompt/server/searchHistory';

import { CliError } from '../../client/CliError';
import { searchOptionsSchema } from './historyOptionsSchema';

export const history = (cwd: string, options: unknown, out: (line: string) => void = console.log) => {
  const parsed = searchOptionsSchema.safeParse(options);
  if (!parsed.success) throw new CliError(`Opción inválida: ${parsed.error.issues[0].message}`);
  searchHistory(cwd, readEntries(cwd), parsed.data).forEach(line => out(JSON.stringify(line)));
};
