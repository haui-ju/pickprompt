import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { detectTarget } from '../project/detectTarget';
import { findEntry } from '../project/findEntry';
import type { InstallTarget } from '../project/InstallTarget';
import { removeOverlayTag } from './removeOverlayTag';
import { unignorePickpromptFiles } from './unignorePickpromptFiles';

const removeFromEntry = (root: string, { create, stub = '' }: InstallTarget, entry: string) => {
  const path = join(root, entry);
  const removal = removeOverlayTag(readFileSync(path, 'utf8'));
  if (removal.status !== 'removed') return removal.status;
  if (create?.includes(entry) && removal.source.trim() === stub) rmSync(path);
  else writeFileSync(path, removal.source);
  return removal.status;
};

export const remove = (root: string) => {
  const changed: string[] = [];
  const warnings: string[] = [];
  const target = detectTarget(root);
  const entry = target && findEntry(root, target);
  if (entry) {
    const status = removeFromEntry(root, target, entry);
    if (status === 'removed') changed.push(entry);
    if (status === 'modified') warnings.push(`${entry} carga overlay.js con una línea cambiada: quítala a mano`);
  }

  const gitignorePath = join(root, '.gitignore');
  const gitignore = existsSync(gitignorePath) && unignorePickpromptFiles(readFileSync(gitignorePath, 'utf8'));
  if (typeof gitignore === 'string') {
    writeFileSync(gitignorePath, gitignore);
    changed.push('.gitignore');
  }
  return { changed, warnings };
};
