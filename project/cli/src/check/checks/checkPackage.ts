import { dirname } from 'node:path';

import { readManifest } from '../../project/readManifest';
import type { CheckResult } from './CheckResult';

const declares = (dir: string): boolean => {
  const manifest = readManifest(dir);
  if (manifest && 'pickprompt' in { ...manifest.dependencies, ...manifest.devDependencies }) return true;
  return dirname(dir) !== dir && declares(dirname(dir));
};

export const checkPackage = (root: string): CheckResult => {
  if (!declares(root))
    return { ok: false, message: 'pickprompt no está en package.json: instálalo con /pickprompt init' };
  return { ok: true, message: 'pickprompt está en package.json' };
};
