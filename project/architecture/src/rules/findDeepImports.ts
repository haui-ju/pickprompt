import { parseSource } from '../parse/parseSource';
import { resolveImport } from '../paths/resolveImport';
import type { Violation } from '../Violation';

const RULE = 'deep-import';
const LIBRARY_FILE = /^ui\/src\/lib\/([^/]+)\/(.+)$/;
const INDEX_FILE = /^index(\.tsx?)?$/;

const belongsTo = (file: string, library: string) =>
  file.startsWith(`ui/src/lib/${library}/`) || file.startsWith(`ui/test/lib/${library}/`);

/** Lists the imports that reach a file inside a `ui/src/lib/<name>/` library from outside it, which must go through its `index`. */
export const findDeepImports = (file: string, source: string): Violation[] =>
  parseSource(source, file).imports.flatMap(({ specifier, line }) => {
    const resolved = resolveImport(file, specifier);
    const [, library, inner] = (resolved && LIBRARY_FILE.exec(resolved)) || [];
    if (!library || INDEX_FILE.test(inner) || belongsTo(file, library)) return [];
    return [{ rule: RULE, file, line, message: `importa ${specifier}: usa lib/${library} (su index)` }];
  });
