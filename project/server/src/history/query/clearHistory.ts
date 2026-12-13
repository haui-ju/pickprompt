import { rmSync } from 'node:fs';

import { readEntries, type StoredEntry } from '../store/readEntries';
import { selectExpired } from './selectExpired';

export interface ClearOptions {
  olderThanDays?: number;
  all?: boolean;
  dryRun?: boolean;
  now: number;
}

const select = (stored: StoredEntry[], { olderThanDays, all, now }: ClearOptions) => {
  if (all) return stored;
  if (olderThanDays === undefined) return [];
  return selectExpired(stored, olderThanDays, now);
};

export const clearHistory = (cwd: string, options: ClearOptions) => {
  const selected = select(readEntries(cwd), options);
  if (!options.dryRun) selected.forEach(({ dir }) => rmSync(dir, { recursive: true, force: true }));
  return selected.length;
};
