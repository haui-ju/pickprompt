import { dirname, normalize, join } from 'node:path/posix';

/** Resolves a relative import specifier against the file that writes it; returns undefined for packages. */
export const resolveImport = (file: string, specifier: string) =>
  specifier.startsWith('.') ? normalize(join(dirname(file), specifier)) : undefined;
