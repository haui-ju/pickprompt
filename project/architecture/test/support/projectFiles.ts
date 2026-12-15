import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

import type { SourceFile } from '../../src/rules/findUnusedExports';

const PROJECT_ROOT = resolve(import.meta.dirname, '../../..');
const SOURCE_FILE = /\.tsx?$/;
const IGNORED_FOLDERS = new Set(['node_modules', 'dist', '.next']);

export const CHECKED_SOURCES = [
  'common/src',
  'server/src',
  'cli/src',
  'ui/src/lib',
  'ui/src/entries',
  'ui/src/components',
  'ui/src/components-app',
  'ui/src/global-store',
];

export const EVERY_SOURCE = [
  ...CHECKED_SOURCES,
  'common/test',
  'server/test',
  'cli/test',
  'ui/src',
  'ui/test',
  'ui/gallery',
  'examples/app/app',
  'examples/app/dev',
  'examples/app/test',
];

const listFiles = (folder: string): string[] => {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    if (IGNORED_FOLDERS.has(entry.name)) return [];
    const path = join(folder, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
};

/** Reads every TypeScript file under the given folders of `project/`, with its path relative to `project/`. */
export const projectFiles = (folders: string[]): SourceFile[] =>
  folders
    .flatMap(folder => listFiles(join(PROJECT_ROOT, folder)))
    .filter(path => SOURCE_FILE.test(path))
    .map(path => ({ path: relative(PROJECT_ROOT, path), source: readFileSync(path, 'utf8') }));

/** Lists the `.css` files under the given folders of `project/`, with their path relative to `project/`. */
export const projectCssFiles = (folders: string[]): string[] =>
  folders
    .flatMap(folder => listFiles(join(PROJECT_ROOT, folder)))
    .filter(path => path.endsWith('.css'))
    .map(path => relative(PROJECT_ROOT, path));
