import type { StoredEntry } from '../store/readEntries';

/** Lowercase searchable text of an entry: page, element, prompts, summaries and changed files. */
export const haystack = ({ entry }: StoredEntry) =>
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
