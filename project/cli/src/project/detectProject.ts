import { join } from 'node:path';

import { detectPackageManager } from './detectPackageManager';
import { detectTarget } from './detectTarget';
import { findEntry } from './findEntry';
import { listWorkspaceApps } from './listWorkspaceApps';
import { readManifest } from './readManifest';

export const detectProject = (root: string) => {
  const manifest = readManifest(root);
  const shared = Object.keys({ ...manifest?.dependencies, ...manifest?.devDependencies });
  const apps = ['.', ...listWorkspaceApps(root)].flatMap(dir => {
    const path = join(root, dir);
    const target = detectTarget(path, dir === '.' ? [] : shared);
    if (!target) return [];
    return [{ dir, target: target.id, name: target.name, form: target.form, file: findEntry(path, target) }];
  });
  return { packageManager: detectPackageManager(root), apps };
};
