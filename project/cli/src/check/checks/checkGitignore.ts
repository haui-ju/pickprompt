import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ignorePickpromptFiles } from '../../init/ignorePickpromptFiles';
import type { CheckResult } from './CheckResult';

export const checkGitignore = (root: string): CheckResult => {
  const path = join(root, '.gitignore');
  const complete = existsSync(path) && ignorePickpromptFiles(readFileSync(path, 'utf8')) === undefined;
  if (!complete) return { ok: false, message: '.gitignore no ignora los archivos locales de .pickprompt/' };
  return { ok: true, message: '.gitignore ignora los archivos locales de .pickprompt/' };
};
