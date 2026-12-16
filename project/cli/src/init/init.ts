import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

import { createConfig, type InitialConfig } from '@pickprompt/server/createConfig';
import { createShortcuts } from '@pickprompt/server/createShortcuts';
import { createTemplates } from '@pickprompt/server/createTemplates';
import { readConfig } from '@pickprompt/server/readConfig';

import { CliError } from '../client/CliError';
import { detectProject } from '../project/detectProject';
import { detectTarget } from '../project/detectTarget';
import { findEntry } from '../project/findEntry';
import type { InstallTarget } from '../project/InstallTarget';
import { appendModuleLine } from './appendModuleLine';
import { buildSnippet } from './buildSnippet';
import type { DevCondition } from './DevCondition';
import { findWorkspaceRoot } from './findWorkspaceRoot';
import { ignorePickpromptFiles } from './ignorePickpromptFiles';
import { insertOverlayTag } from './insertOverlayTag';

interface InitOptions extends InitialConfig {
  condition?: DevCondition;
  manual?: boolean;
}

const readIfExists = (path: string) => (existsSync(path) ? readFileSync(path, 'utf8') : undefined);

const buildSessionHint = (root: string) => {
  const workspaceRoot = findWorkspaceRoot(root, readIfExists);
  if (!workspaceRoot) return undefined;
  return `Abre la sesión de Claude Code en ${relative(workspaceRoot, root)}`;
};

const PLACES = {
  'jsx-body': 'Añade esta línea dentro de <body> en tu layout',
  module: 'Añade esta línea en el archivo de entrada de tu app',
  html: 'Añade esta línea dentro de <body> en tu página',
};

const manualHint = (reason: string, place: string, tag: string) =>
  `${reason}. No se cambió el código. ${place}:\n${tag}`;

const chooseApp = (root: string) => {
  const apps = detectProject(root).apps.filter(app => app.dir !== '.');
  if (!apps.length) return undefined;
  const listed = apps.map(app => `${app.dir} (${app.name})`).join(', ');
  return `Es un monorepo. Indica la app: pickprompt init <carpeta>. Apps: ${listed}`;
};

const createEntry = (root: string, { create, stub }: InstallTarget, tag: string) => {
  if (!create) return undefined;
  const path = create.find(option => existsSync(join(root, dirname(dirname(option))))) ?? create.at(-1)!;
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), `${tag}\n${stub ? `${stub}\n` : ''}`);
  return path;
};

const insert = (root: string, target: InstallTarget | undefined, tag: string, place: string) => {
  const fail = (reason: string) => new CliError(manualHint(reason, place, tag));
  if (!target) throw new CliError(chooseApp(root) ?? manualHint(`No reconocí el proyecto en ${root}`, place, tag));
  const entry = findEntry(root, target);
  if (!entry) {
    const created = createEntry(root, target, tag);
    if (created) return created;
    throw fail(`No encontré el archivo de entrada de ${target.name} en ${root}`);
  }

  const source = readFileSync(join(root, entry), 'utf8');
  const insertion = target.form === 'module' ? appendModuleLine(source, tag) : insertOverlayTag(source, tag);
  if (insertion.status === 'unsupported') throw fail(`${entry} no tiene </body>`);
  if (insertion.status !== 'inserted') return undefined;
  writeFileSync(join(root, entry), insertion.source);
  return entry;
};

export const init = (root: string, { port, origins, condition, manual }: InitOptions = {}) => {
  const target = detectTarget(root);
  const tag = buildSnippet(target, port ?? readConfig(root).port, condition);
  const place = PLACES[target?.form ?? 'jsx-body'];
  const changed: string[] = [];
  const entry = !manual && insert(root, target, tag, place);
  if (entry) changed.push(entry);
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
  return { changed, tag, place, warning: entry ? target?.warning : undefined, sessionHint: buildSessionHint(root) };
};
