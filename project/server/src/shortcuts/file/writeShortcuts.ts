import { mkdirSync, writeFileSync } from 'node:fs';

import { pickpromptDir } from '../../files/pickpromptDir';
import { renderShortcuts } from './renderShortcuts';
import { shortcutsPath } from './shortcutsPath';
import type { Shortcuts } from '../schema/shortcutsSchema';

export const writeShortcuts = (cwd: string, shortcuts: Shortcuts) => {
  mkdirSync(pickpromptDir(cwd), { recursive: true });
  writeFileSync(shortcutsPath(cwd), renderShortcuts(shortcuts));
};
