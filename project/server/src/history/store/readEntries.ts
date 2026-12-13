import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { readJsonFile } from '../../files/readJsonFile';
import { historyEntrySchema, type HistoryEntry } from '../entry/HistoryEntry';
import { historyDir } from './historyDir';

export interface StoredEntry {
  entry: HistoryEntry;
  dir: string;
}

const subfolders = (dir: string) => readdirSync(dir, { withFileTypes: true }).filter(item => item.isDirectory());

export const readEntries = (cwd: string): StoredEntry[] => {
  const root = historyDir(cwd);
  if (!existsSync(root)) return [];
  return subfolders(root)
    .flatMap(day => subfolders(join(root, day.name)).map(item => join(root, day.name, item.name)))
    .flatMap(dir => {
      const entry = readJsonFile(join(dir, 'entry.json'), historyEntrySchema);
      return entry ? [{ entry, dir }] : [];
    });
};
