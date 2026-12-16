import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import type { InstallTarget } from './InstallTarget';

const HTML_SCRIPT = /<script[^>]*\bsrc=["']\/?([^"':]+\.(?:tsx?|jsx?))["']/;

const fromHtml = (root: string, html: string) => {
  const path = join(root, html);
  const source = existsSync(path) ? HTML_SCRIPT.exec(readFileSync(path, 'utf8'))?.[1] : undefined;
  return source && join(dirname(html), source);
};

export const findEntry = (root: string, { entries, htmlEntry, form }: InstallTarget) => {
  const declared = htmlEntry ? fromHtml(root, htmlEntry) : undefined;
  const found = [...(declared ? [declared] : []), ...entries].flatMap(pattern =>
    globSync(pattern, { cwd: root }).sort(),
  );
  if (form === 'module') return found[0];
  return found.find(path => readFileSync(join(root, path), 'utf8').includes('</body>')) ?? found[0];
};
