import { existsSync } from 'node:fs';

import { shortcutsPath } from './shortcutsPath';
import { DEFAULT_SHORTCUTS } from './shortcutsSchema';
import { writeShortcuts } from './writeShortcuts';

export const createShortcuts = (cwd: string) => {
  if (existsSync(shortcutsPath(cwd))) return false;
  writeShortcuts(cwd, DEFAULT_SHORTCUTS);
  return true;
};
