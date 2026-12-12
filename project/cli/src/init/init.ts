import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { CliError } from '../client/CliError';
import { ignoreSessionDir } from './ignoreSessionDir';
import { insertOverlayTag, OVERLAY_TAG } from './insertOverlayTag';

const LAYOUTS = ['app/layout.tsx', 'src/app/layout.tsx'];

const manualHint = (reason: string) =>
  `${reason}. No se cambió nada. Añade esta línea dentro de <body> en tu layout:\n${OVERLAY_TAG}`;

export const init = (root: string): string[] => {
  const layout = LAYOUTS.find(path => existsSync(join(root, path)));
  if (!layout) throw new CliError(manualHint(`No encontré ${LAYOUTS.join(' ni ')} en ${root}`));

  const insertion = insertOverlayTag(readFileSync(join(root, layout), 'utf8'));
  if (insertion.status === 'unsupported') throw new CliError(manualHint(`${layout} no tiene </body>`));

  const changed: string[] = [];
  if (insertion.status === 'inserted') {
    writeFileSync(join(root, layout), insertion.source);
    changed.push(layout);
  }

  const gitignorePath = join(root, '.gitignore');
  const gitignore = ignoreSessionDir(existsSync(gitignorePath) ? readFileSync(gitignorePath, 'utf8') : '');
  if (gitignore !== undefined) {
    writeFileSync(gitignorePath, gitignore);
    changed.push('.gitignore');
  }
  return changed;
};
