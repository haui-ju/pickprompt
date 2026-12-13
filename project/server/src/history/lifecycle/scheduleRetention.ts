import { clearHistory } from '../query/clearHistory';

const DAY_MS = 86_400_000;

export const scheduleRetention = (
  cwd: string,
  retentionDays: number | null,
  now: () => number,
  intervalMs = DAY_MS,
) => {
  if (retentionDays === null) return () => {};
  const prune = () => clearHistory(cwd, { olderThanDays: retentionDays, now: now() });
  prune();
  const timer = setInterval(prune, intervalMs);
  timer.unref();
  return () => clearInterval(timer);
};
