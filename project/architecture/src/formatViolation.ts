import type { Violation } from './Violation';

/** Writes a violation as one line with its file, line and rule, so a failed test lists what to fix. */
export const formatViolation = ({ rule, file, line, message }: Violation) =>
  `${file}${line ? `:${line}` : ''}  [${rule}] ${message}`;
