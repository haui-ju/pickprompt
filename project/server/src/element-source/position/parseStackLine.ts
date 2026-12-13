import type { Position } from '@pickprompt/common/rawFrameSchema';

const POSITION = /\(?((?:about:\/\/React\/[A-Za-z]+\/)?(?:file|https?|webpack-internal):.+?):(\d+):(\d+)\)?$/;
const SERVER_PREFIX = /^about:\/\/React\/[A-Za-z]+\//;

export const parseStackLine = (line: string): Position | undefined => {
  const match = POSITION.exec(line.trim());
  if (!match) return undefined;
  const [, url, row, column] = match;
  const position = { line: Number(row), column: Number(column) };
  if (!SERVER_PREFIX.test(url) || url.includes('webpack-internal:')) return { ...position, file: url };
  return { ...position, file: url.replace(SERVER_PREFIX, '').replace(/\?\d+$/, '') };
};
