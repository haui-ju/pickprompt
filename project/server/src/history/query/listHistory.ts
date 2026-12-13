import { FAILED_STATES, type HistorySummary } from '@pickprompt/common/historyView';

import type { HistoryEntry } from '../entry/HistoryEntry';
import type { StoredEntry } from '../store/readEntries';
import { haystack } from './haystack';

export interface HistoryPage {
  types?: string[];
  failed?: boolean;
  text?: string;
  offset: number;
  limit: number;
}

export const typesOf = (entry: HistoryEntry) => [
  ...new Set([entry.template, ...(entry.picks ?? []).flatMap(pick => pick.template ?? [])]),
];

const toSummary = ({ entry }: StoredEntry): HistorySummary => ({
  id: entry.id,
  createdAt: entry.createdAt,
  template: entry.template,
  templates: typesOf(entry),
  state: entry.state,
  prompt: entry.exchanges[0].prompt,
  page: entry.page,
  tag: entry.element?.tag,
  picks: entry.picks?.length ?? 0,
});

/** One page of history summaries, newest first, with the dialog filters applied. */
export const listHistory = (stored: StoredEntry[], { types, failed, text, offset, limit }: HistoryPage) => {
  const matching = stored
    .filter(item => !types?.length || typesOf(item.entry).some(type => types.includes(type)))
    .filter(item => !failed || FAILED_STATES.includes(item.entry.state))
    .filter(item => !text || haystack(item).includes(text.toLowerCase()))
    .sort((first, second) => second.entry.createdAt - first.entry.createdAt);
  return { entries: matching.slice(offset, offset + limit).map(toSummary), total: matching.length };
};
