import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { ConfigError } from '@pickprompt/server/configError';
import { readConfig } from '@pickprompt/server/readConfig';

import type { CheckResult } from './CheckResult';

export const checkConfig = (root: string): CheckResult => {
  if (!existsSync(join(root, '.pickprompt/config.yaml'))) {
    return { ok: false, message: 'Falta .pickprompt/config.yaml: ejecuta pickprompt init' };
  }
  try {
    readConfig(root);
    return { ok: true, message: '.pickprompt/config.yaml es válido' };
  } catch (error) {
    if (error instanceof ConfigError) return { ok: false, message: error.message };
    throw error;
  }
};
