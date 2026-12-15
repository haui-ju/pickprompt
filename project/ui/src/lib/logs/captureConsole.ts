import { LOG_LEVELS, MAX_LOG_LENGTH, type LogEntry } from '@pickprompt/common/logLimits';

const MAX_BUFFERED = 200;

const format = (value: unknown) => {
  if (typeof value == 'string') return value;
  if (value instanceof Error) return value.stack || value.message;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
};

/** Records every console message in memory (the latest 200) while leaving the console untouched. */
export const captureConsole = (target: Console, logs: LogEntry[]) =>
  LOG_LEVELS.forEach(level => {
    const original = target[level];
    target[level] = (...args: unknown[]) => {
      logs.push({ level, text: args.map(format).join(' ').slice(0, MAX_LOG_LENGTH) });
      if (logs.length > MAX_BUFFERED) logs.shift();
      original.apply(target, args);
    };
  });
