import { MAX_LOGS, type LogEntry } from '@pickprompt/common/logLimits';

/** The latest messages whose text starts with the prefix (all of them when it is empty). */
export const filterLogs = (entries: LogEntry[], prefix: string) =>
  entries.filter(({ text }) => text.startsWith(prefix)).slice(-MAX_LOGS);
