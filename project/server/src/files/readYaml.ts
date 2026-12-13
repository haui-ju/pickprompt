import { readFileSync } from 'node:fs';

import { parse } from 'yaml';

import { ConfigError } from '../config/ConfigError';

export const readYaml = (path: string, name: string): unknown => {
  try {
    return parse(readFileSync(path, 'utf8')) ?? {};
  } catch (error) {
    throw new ConfigError(`No pude leer ${name}: ${(error as Error).message}`);
  }
};
