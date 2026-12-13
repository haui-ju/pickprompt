import type { HistoryEntry, HistoryState } from '../entry/HistoryEntry';
import { readEntries } from '../store/readEntries';
import { writeEntry } from '../store/writeEntry';

const OPEN_STATES: readonly HistoryState[] = ['pending', 'delivered'];

const interrupted = (entry: HistoryEntry): HistoryEntry => {
  const exchanges = entry.exchanges.map(exchange =>
    OPEN_STATES.includes(exchange.state) ? { ...exchange, state: 'interrupted' as const } : exchange,
  );
  return { ...entry, exchanges, state: exchanges.at(-1)?.state ?? entry.state };
};

export const interruptStale = (cwd: string) =>
  readEntries(cwd)
    .filter(({ entry }) => entry.exchanges.some(exchange => OPEN_STATES.includes(exchange.state)))
    .forEach(({ entry }) => writeEntry(cwd, interrupted(entry)));
