import { identifiersOf } from '../parse/identifiersOf';
import { parseSource } from '../parse/parseSource';
import type { Violation } from '../Violation';
import type { SourceFile } from './findUnusedExports';

const RULE = 'unused-index-export';

/** Lists the names a library's `index` re-exports that no file outside the library mentions. */
export const findUnusedIndexExports = (index: SourceFile, outside: SourceFile[]): Violation[] =>
  parseSource(index.source, index.path)
    .exports.filter(({ name }) => !outside.some(({ source }) => identifiersOf(source).has(name)))
    .map(({ name, line }) => ({
      rule: RULE,
      file: index.path,
      line,
      message: `el index reexporta "${name}" y nadie fuera de la librería lo usa`,
    }));
