import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

import { pickpromptDir } from '../files/pickpromptDir';
import { shortcutsPath } from './shortcutsPath';
import { DEFAULT_PICK } from './shortcutsSchema';

const CONTENT = `# Atajos de pickprompt. Se comparte por git. Enter envía y Esc cierra: son fijos.
pick: ${DEFAULT_PICK} # enciende y apaga Pick
through: Tab # con Pick activo, aparta lo que cubre; hasta dos niveles
`;

export const createShortcuts = (cwd: string) => {
  if (existsSync(shortcutsPath(cwd))) return false;
  mkdirSync(pickpromptDir(cwd), { recursive: true });
  writeFileSync(shortcutsPath(cwd), CONTENT);
  return true;
};
