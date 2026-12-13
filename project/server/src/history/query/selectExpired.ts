import type { StoredEntry } from '../store/readEntries';

const DAY_MS = 86_400_000;

export const selectExpired = (stored: StoredEntry[], days: number, now: number) =>
  stored.filter(({ entry }) => entry.createdAt < now - days * DAY_MS);
