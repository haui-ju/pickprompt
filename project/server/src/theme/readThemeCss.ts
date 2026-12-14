import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Look } from '@pickprompt/common/look';

import { pickpromptDir } from '../files/pickpromptDir';
import { LOOK_CSS } from './looks';

const MAX_THEME_BYTES = 20_000;

export const themePath = (cwd: string) => join(pickpromptDir(cwd), 'theme.css');

/** The look's preset followed by the project's own `.pickprompt/theme.css` (ignored when it is too big or missing). */
export const readThemeCss = (cwd: string, look: Look) => {
  const path = themePath(cwd);
  const own = existsSync(path) ? readFileSync(path, 'utf8') : '';
  return LOOK_CSS[look] + (own.length > MAX_THEME_BYTES ? '' : own);
};
