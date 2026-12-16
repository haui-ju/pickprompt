import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { detectTarget } from '../project/detectTarget';
import { findEntry } from '../project/findEntry';
import { removeOverlayTag } from './removeOverlayTag';
import { unignorePickpromptFiles } from './unignorePickpromptFiles';

export const remove = (root: string) => {
  const changed: string[] = [];
  const warnings: string[] = [];
  const target = detectTarget(root);
  const entry = target && findEntry(root, target);
  if (entry) {
    const removal = removeOverlayTag(readFileSync(join(root, entry), 'utf8'));
    if (removal.status === 'removed') {
      writeFileSync(join(root, entry), removal.source);
      changed.push(entry);
    }
    if (removal.status === 'modified')
      warnings.push(`${entry} carga overlay.js con una línea cambiada: quítala a mano`);
  }

  const gitignorePath = join(root, '.gitignore');
  const gitignore = existsSync(gitignorePath) && unignorePickpromptFiles(readFileSync(gitignorePath, 'utf8'));
  if (typeof gitignore === 'string') {
    writeFileSync(gitignorePath, gitignore);
    changed.push('.gitignore');
  }
  return { changed, warnings };
};
