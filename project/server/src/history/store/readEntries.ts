import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { readJsonFile } from '../../files/readJsonFile';
import { historyEntrySchema, type HistoryEntry } from '../entry/HistoryEntry';
import { historyDir } from './historyDir';

export interface StoredEntry {
  entry: HistoryEntry;
  dir: string;
}

export const readEntries = (cwd: string): StoredEntry[] => {
  const root = historyDir(cwd);
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true })
    .filter(item => item.isDirectory())
    .map(item => join(root, item.name))
    .flatMap(dir => {
      const entry = readJsonFile(join(dir, 'entry.json'), historyEntrySchema);
      return entry ? [{ entry, dir }] : [];
    });
};
