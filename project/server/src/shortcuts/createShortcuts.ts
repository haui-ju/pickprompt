import { existsSync } from 'node:fs';

import { shortcutsPath } from './file/shortcutsPath';
import { DEFAULT_SHORTCUTS } from './schema/defaultShortcuts';
import { writeShortcuts } from './file/writeShortcuts';

export const createShortcuts = (cwd: string) => {
  if (existsSync(shortcutsPath(cwd))) return false;
  writeShortcuts(cwd, DEFAULT_SHORTCUTS);
  return true;
};
