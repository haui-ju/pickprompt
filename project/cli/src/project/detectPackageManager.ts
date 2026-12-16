import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { readManifest } from './readManifest';

const LOCKFILES = {
  'pnpm-lock.yaml': 'pnpm',
  'yarn.lock': 'yarn',
  'bun.lock': 'bun',
  'bun.lockb': 'bun',
  'package-lock.json': 'npm',
} as const;

type PackageManager = (typeof LOCKFILES)[keyof typeof LOCKFILES];

const MANAGERS: string[] = Object.values(LOCKFILES);

const isManager = (name: string | undefined): name is PackageManager => Boolean(name) && MANAGERS.includes(name!);

export const detectPackageManager = (dir: string): PackageManager => {
  const declared = readManifest(dir)?.packageManager?.split('@')[0];
  if (isManager(declared)) return declared;
  const lockfile = Object.entries(LOCKFILES).find(([file]) => existsSync(join(dir, file)));
  if (lockfile) return lockfile[1];
  return dirname(dir) === dir ? 'npm' : detectPackageManager(dirname(dir));
};
