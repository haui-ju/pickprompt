import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const OVERLAY_REFERENCE = /localhost:\d+\/overlay\.js/;
const SCANNED_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.html', '.htm', '.json', '.rsc', '.txt']);
const SKIPPED_FOLDERS = new Set(['node_modules', 'cache']);
const MAX_FILE_BYTES = 5 * 1024 * 1024;

const filesOf = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap(item => {
    const path = join(dir, item.name);
    if (item.isDirectory()) return SKIPPED_FOLDERS.has(item.name) ? [] : filesOf(path);
    return SCANNED_EXTENSIONS.has(extname(item.name)) && statSync(path).size <= MAX_FILE_BYTES ? [path] : [];
  });

export const scanBuild = (dir: string) =>
  filesOf(dir)
    .filter(file => OVERLAY_REFERENCE.test(readFileSync(file, 'utf8')))
    .map(file => relative(dir, file));
