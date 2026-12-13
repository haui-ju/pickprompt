import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { parse } from 'yaml';
import { z } from 'zod';

import { pickpromptDir } from '../files/pickpromptDir';
import { readJsonFile } from '../files/readJsonFile';
import { ConfigError } from './ConfigError';
import { configPath } from './configPath';
import { configSchema, type Config } from './configSchema';

const legacySchema = z.object({ port: z.coerce.number().int() });

const parseYaml = (path: string) => {
  try {
    return parse(readFileSync(path, 'utf8')) ?? {};
  } catch (error) {
    throw new ConfigError(`No pude leer .pickprompt/config.yaml: ${(error as Error).message}`);
  }
};

export const readConfig = (cwd: string): Config => {
  const path = configPath(cwd);
  if (!existsSync(path)) {
    const legacy = readJsonFile(join(pickpromptDir(cwd), 'config.json'), legacySchema);
    return configSchema.parse({ port: legacy?.port });
  }
  const result = configSchema.safeParse(parseYaml(path));
  if (result.success) return result.data;
  const [issue] = result.error.issues;
  throw new ConfigError(`Valor inválido en .pickprompt/config.yaml (${issue.path.join('.')}): ${issue.message}`);
};
