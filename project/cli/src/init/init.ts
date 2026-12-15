import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { createConfig, type InitialConfig } from '@pickprompt/server/createConfig';
import { createShortcuts } from '@pickprompt/server/createShortcuts';
import { createTemplates } from '@pickprompt/server/createTemplates';
import { readConfig } from '@pickprompt/server/readConfig';

import { CliError } from '../client/CliError';
import { buildOverlayTag, type DevCondition } from './buildOverlayTag';
import { findLayout, LAYOUTS } from './findLayout';
import { findWorkspaceRoot } from './findWorkspaceRoot';
import { ignorePickpromptFiles } from './ignorePickpromptFiles';
import { insertOverlayTag } from './insertOverlayTag';

export interface InitOptions extends InitialConfig {
  condition?: DevCondition;
  manual?: boolean;
}

const readIfExists = (path: string) => (existsSync(path) ? readFileSync(path, 'utf8') : undefined);

const buildSessionHint = (root: string) => {
  const workspaceRoot = findWorkspaceRoot(root, readIfExists);
  if (!workspaceRoot) return undefined;
  return `Abre la sesión de Claude Code en ${relative(workspaceRoot, root)}`;
};

const manualHint = (reason: string, tag: string) =>
  `${reason}. No se cambió el layout. Añade esta línea dentro de <body> en tu layout:\n${tag}`;

const insertIntoLayout = (root: string, tag: string) => {
  const layout = findLayout(root);
  if (!layout) throw new CliError(manualHint(`No encontré ${LAYOUTS.join(' ni ')} en ${root}`, tag));

  const insertion = insertOverlayTag(readFileSync(join(root, layout), 'utf8'), tag);
  if (insertion.status === 'unsupported') throw new CliError(manualHint(`${layout} no tiene </body>`, tag));
  if (insertion.status !== 'inserted') return undefined;
  writeFileSync(join(root, layout), insertion.source);
  return layout;
};

export const init = (root: string, { port, origins, condition, manual }: InitOptions = {}) => {
  const tag = buildOverlayTag(port ?? readConfig(root).port, condition);
  const changed: string[] = [];
  const layout = !manual && insertIntoLayout(root, tag);
  if (layout) changed.push(layout);
  if (createConfig(root, { port, origins })) changed.push('.pickprompt/config.yaml');
  if (createShortcuts(root)) changed.push('.pickprompt/shortcuts.yaml');
  if (createTemplates(root)) changed.push('.pickprompt/templates/');

  const gitignorePath = join(root, '.gitignore');
  const current = existsSync(gitignorePath) ? readFileSync(gitignorePath, 'utf8') : '';
  const gitignore = ignorePickpromptFiles(current);
  if (gitignore !== undefined) {
    writeFileSync(gitignorePath, gitignore);
    changed.push('.gitignore');
  }
  return { changed, tag, sessionHint: buildSessionHint(root) };
};
