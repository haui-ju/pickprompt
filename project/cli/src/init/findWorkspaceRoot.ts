import { dirname, join } from 'node:path';

export type ReadFile = (path: string) => string | undefined;

const declaresWorkspaces = (readFile: ReadFile, dir: string) => {
  if (readFile(join(dir, 'pnpm-workspace.yaml')) !== undefined) return true;
  const manifest = readFile(join(dir, 'package.json'));
  if (manifest === undefined) return false;
  try {
    return Boolean((JSON.parse(manifest) as { workspaces?: unknown }).workspaces);
  } catch {
    return false;
  }
};

/** Returns the closest folder above `appDir` that declares a pnpm or package.json workspace, or undefined. */
export const findWorkspaceRoot = (appDir: string, readFile: ReadFile): string | undefined => {
  const parent = dirname(appDir);
  if (parent === appDir) return undefined;
  return declaresWorkspaces(readFile, parent) ? parent : findWorkspaceRoot(parent, readFile);
};
