import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { findEntry } from './findEntry';
import { INSTALL_TARGETS } from './installTargets';
import { readManifest } from './readManifest';

export const detectTarget = (root: string, inherited: string[] = []) => {
  const manifest = readManifest(root);
  const names = new Set(manifest ? Object.keys({ ...manifest.dependencies, ...manifest.devDependencies }) : inherited);
  const declared = INSTALL_TARGETS.filter(target => target.dependencies.some(name => names.has(name)));
  const marked = INSTALL_TARGETS.filter(target => target.markers.some(path => existsSync(join(root, path))));
  const candidates = declared.length ? declared : marked;
  const [first] = candidates;
  const variants = candidates.filter(target => target.dependencies[0] === first?.dependencies[0]);
  return variants.find(target => findEntry(root, target)) ?? first;
};
