import { relative } from 'node:path';

import type { HistoryState } from '../entry/HistoryEntry';
import { formatStamp } from '../store/formatStamp';
import type { StoredEntry } from '../store/readEntries';

export interface HistoryFilters {
  status?: HistoryState;
  text?: string;
  since?: string;
  limit: number;
}

export interface HistoryLine {
  id: string;
  date: string;
  time: string;
  type: string;
  state: string;
  prompt: string;
  page?: string;
  tag?: string;
  files: string[];
  path: string;
}

const haystack = ({ entry }: StoredEntry) =>
  [
    entry.page,
    entry.element?.tag,
    entry.element?.selector,
    entry.element?.text,
    ...entry.exchanges.flatMap(exchange => [
      exchange.prompt,
      exchange.summary,
      ...exchange.files.map(file => file.file),
    ]),
  ]
    .filter(Boolean)
    .join('\n')
    .toLowerCase();

const toLine = (cwd: string, { entry, dir }: StoredEntry): HistoryLine => {
  const { date, time } = formatStamp(entry.createdAt);
  return {
    id: entry.id,
    date,
    time,
    type: entry.template,
    state: entry.state,
    prompt: entry.exchanges[0].prompt,
    page: entry.page,
    tag: entry.element?.tag,
    files: [...new Set(entry.exchanges.flatMap(exchange => exchange.files.map(file => file.file)))],
    path: relative(cwd, `${dir}/entry.md`),
  };
};

export const searchHistory = (cwd: string, stored: StoredEntry[], { status, text, since, limit }: HistoryFilters) =>
  stored
    .filter(item => !status || item.entry.state === status)
    .filter(item => !text || haystack(item).includes(text.toLowerCase()))
    .filter(item => !since || formatStamp(item.entry.createdAt).date >= since)
    .sort((first, second) => second.entry.createdAt - first.entry.createdAt)
    .slice(0, limit)
    .map(item => toLine(cwd, item));
