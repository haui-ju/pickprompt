import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { InstallTarget } from './InstallTarget';

const HTML_SCRIPT = /<script[^>]*\bsrc=["']\/?([^"':]+\.(?:tsx?|jsx?))["']/;

const fromHtml = (root: string, html: string) => {
  const path = join(root, html);
  return existsSync(path) ? HTML_SCRIPT.exec(readFileSync(path, 'utf8'))?.[1] : undefined;
};

export const findEntry = (root: string, { entries, htmlEntry }: InstallTarget) => {
  const declared = htmlEntry ? fromHtml(root, htmlEntry) : undefined;
  return [...(declared ? [declared] : []), ...entries].find(path => existsSync(join(root, path)));
};
