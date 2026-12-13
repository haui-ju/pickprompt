import { readdir, realpath, stat } from 'node:fs/promises';
import { isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKIPPED = new Set(['node_modules', 'dist', 'build', 'out', 'coverage']);

const listFiles = async (directory: string): Promise<string[]> => {
  const entries = await readdir(directory, { withFileTypes: true }).catch(() => []);
  const nested = await Promise.all(
    entries.map(entry => {
      const path = join(directory, entry.name);
      if (entry.isFile()) return [path];
      if (entry.name.startsWith('.') || SKIPPED.has(entry.name)) return [];
      return listFiles(path);
    }),
  );
  return nested.flat();
};

const toPath = (reference: string) => {
  if (reference.startsWith('file:')) return fileURLToPath(reference);
  if (/^https?:/.test(reference)) return decodeURIComponent(new URL(reference).pathname);
  return reference;
};

export const resolveProjectFile = async (root: string, reference: string) => {
  const path = toPath(reference);
  const rootPath = await realpath(root);
  const isFile =
    isAbsolute(path) &&
    (await stat(path).then(
      info => info.isFile(),
      () => false,
    ));
  if (isFile) {
    const real = await realpath(path);
    return real.startsWith(rootPath + sep) ? relative(rootPath, real) : undefined;
  }
  const suffix = path.replace(/^(\[project\]|\.|\/)+/, '');
  const matches = (await listFiles(rootPath))
    .map(file => relative(rootPath, file))
    .filter(file => file === suffix || file.endsWith(sep + suffix));
  return matches.length === 1 ? matches[0] : undefined;
};
