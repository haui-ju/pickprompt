import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { z } from 'zod';

import type { CheckResult } from './CheckResult';

const packageSchema = z.object({
  dependencies: z.record(z.string(), z.string()).default({}),
  devDependencies: z.record(z.string(), z.string()).default({}),
});

const readPackage = (root: string) => {
  try {
    return packageSchema.parse(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')));
  } catch {
    return undefined;
  }
};

export const checkPackage = (root: string): CheckResult => {
  const manifest = readPackage(root);
  if (!manifest) return { ok: false, message: 'No se pudo leer package.json' };
  const installed = 'pickprompt' in manifest.dependencies || 'pickprompt' in manifest.devDependencies;
  if (!installed) return { ok: false, message: 'pickprompt no está en package.json: instálalo con /pickprompt init' };
  return { ok: true, message: 'pickprompt está en package.json' };
};
