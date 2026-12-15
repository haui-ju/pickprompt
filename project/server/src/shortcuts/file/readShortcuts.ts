import { existsSync } from 'node:fs';

import { ConfigError } from '../../config/ConfigError';
import { readYaml } from '../../files/readYaml';
import { shortcutsPath } from './shortcutsPath';
import { shortcutsSchema, type Shortcuts } from '../schema/shortcutsSchema';

const NAME = '.pickprompt/shortcuts.yaml';

export const readShortcuts = (cwd: string): Shortcuts => {
  const path = shortcutsPath(cwd);
  const result = shortcutsSchema.safeParse(existsSync(path) ? readYaml(path, NAME) : {});
  if (result.success) return result.data;
  const [issue] = result.error.issues;
  throw new ConfigError(`Valor inválido en ${NAME} (${issue.path.join('.')}): ${issue.message}`);
};
