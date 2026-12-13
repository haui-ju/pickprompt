import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { findLayout } from '../init/findLayout';
import { removeOverlayTag } from './removeOverlayTag';
import { unignorePickpromptFiles } from './unignorePickpromptFiles';

export const remove = (root: string) => {
  const changed: string[] = [];
  const warnings: string[] = [];
  const layout = findLayout(root);
  if (layout) {
    const removal = removeOverlayTag(readFileSync(join(root, layout), 'utf8'));
    if (removal.status === 'removed') {
      writeFileSync(join(root, layout), removal.source);
      changed.push(layout);
    }
    if (removal.status === 'modified')
      warnings.push(`${layout} carga overlay.js con una línea cambiada: quítala a mano`);
  }

  const gitignorePath = join(root, '.gitignore');
  const gitignore = existsSync(gitignorePath) && unignorePickpromptFiles(readFileSync(gitignorePath, 'utf8'));
  if (typeof gitignore === 'string') {
    writeFileSync(gitignorePath, gitignore);
    changed.push('.gitignore');
  }
  return { changed, warnings };
};
