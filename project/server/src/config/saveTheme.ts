import { existsSync, readFileSync, writeFileSync } from 'node:fs';

import type { Theme } from '@pickprompt/common/theme';
import { parseDocument } from 'yaml';

import { configPath } from './configPath';
import { createConfig } from './createConfig';

export const saveTheme = (cwd: string, theme: Theme) => {
  const path = configPath(cwd);
  if (!existsSync(path)) createConfig(cwd);
  const document = parseDocument(readFileSync(path, 'utf8'));
  document.set('theme', theme);
  writeFileSync(path, document.toString());
};
