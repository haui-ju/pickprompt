import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { HistoryEntry } from '../entry/HistoryEntry';
import { renderEntry } from '../entry/renderEntry';
import { entryDir } from './entryDir';

export const writeEntry = (cwd: string, entry: HistoryEntry) => {
  const dir = entryDir(cwd, entry);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'entry.json'), `${JSON.stringify(entry, null, 2)}\n`);
  writeFileSync(join(dir, 'entry.md'), renderEntry(entry));
};
