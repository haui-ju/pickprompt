import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const PRODUCTION_FOLDERS = ['dist', 'build', 'out'];

export const findBuildDirs = (root: string, extra: string[] = []) => {
  const next = existsSync(join(root, '.next', 'BUILD_ID')) ? [join(root, '.next')] : [];
  const known = PRODUCTION_FOLDERS.map(folder => join(root, folder));
  return [...next, ...known, ...extra.map(folder => resolve(root, folder))].filter(existsSync);
};
