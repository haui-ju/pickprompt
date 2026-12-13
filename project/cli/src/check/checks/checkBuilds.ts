import { join, relative } from 'node:path';

import { findBuildDirs } from '../build/findBuildDirs';
import { scanBuild } from '../build/scanBuild';
import type { CheckResult } from './CheckResult';

const MAX_LISTED = 5;

export const checkBuilds = (root: string, extraDirs: string[] = []): CheckResult => {
  const dirs = findBuildDirs(root, extraDirs);
  if (!dirs.length) return { ok: true, message: 'No hay un build de producción que revisar' };
  const found = dirs.flatMap(dir => scanBuild(dir).map(file => join(relative(root, dir), file)));
  if (!found.length)
    return { ok: true, message: `Ningún build de producción carga el overlay (${dirs.length} revisado)` };
  const listed = found.slice(0, MAX_LISTED).join(', ');
  return { ok: false, message: `El script del overlay está en el build de producción: ${listed}` };
};
