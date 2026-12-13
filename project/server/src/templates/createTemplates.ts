import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { DEFAULT_TEMPLATES } from './defaults/defaultTemplates';
import { templatesDir } from './reader/templatesDir';

export const createTemplates = (cwd: string) => {
  const dir = templatesDir(cwd);
  const missing = Object.entries(DEFAULT_TEMPLATES).filter(([file]) => !existsSync(join(dir, file)));
  if (!missing.length) return false;
  mkdirSync(dir, { recursive: true });
  missing.forEach(([file, source]) => writeFileSync(join(dir, file), source));
  return true;
};
