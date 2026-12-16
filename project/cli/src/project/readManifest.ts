import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { z } from 'zod';

const dependencies = z.record(z.string(), z.string()).default({});

const manifestSchema = z.object({
  dependencies,
  devDependencies: dependencies,
  packageManager: z.string().optional(),
  workspaces: z.union([z.array(z.string()), z.object({ packages: z.array(z.string()) })]).optional(),
});

export const readManifest = (dir: string) => {
  try {
    return manifestSchema.parse(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')));
  } catch {
    return undefined;
  }
};
