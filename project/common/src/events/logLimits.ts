export const LOG_LEVELS = ['log', 'info', 'warn', 'error', 'debug'] as const;
export const MAX_LOGS = 50;
export const MAX_LOG_LENGTH = 500;

export interface LogEntry {
  level: (typeof LOG_LEVELS)[number];
  text: string;
}
