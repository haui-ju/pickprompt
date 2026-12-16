import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { parse } from 'yaml';
import { z } from 'zod';

import { readManifest } from './readManifest';

const pnpmSchema = z.object({ packages: z.array(z.string()).default([]) });

const pnpmPatterns = (root: string) => {
  const path = join(root, 'pnpm-workspace.yaml');
  if (!existsSync(path)) return [];
  return pnpmSchema.safeParse(parse(readFileSync(path, 'utf8'))).data?.packages ?? [];
};

const manifestPatterns = (root: string) => {
  const declared = readManifest(root)?.workspaces ?? [];
  return Array.isArray(declared) ? declared : declared.packages;
};

const nxPatterns = (root: string) => (existsSync(join(root, 'nx.json')) ? ['**'] : []);

const find = (root: string, patterns: string[], file: string) =>
  patterns.flatMap(pattern =>
    globSync(`${pattern}/${file}`, { cwd: root, exclude: path => path.endsWith('node_modules') }),
  );

export const listWorkspaceApps = (root: string) => {
  const patterns = [...pnpmPatterns(root), ...manifestPatterns(root)].filter(pattern => !pattern.startsWith('!'));
  const found = [...find(root, patterns, 'package.json'), ...find(root, nxPatterns(root), 'project.json')];
  return [...new Set(found.map(file => dirname(file)))].filter(dir => dir !== '.').sort();
};
