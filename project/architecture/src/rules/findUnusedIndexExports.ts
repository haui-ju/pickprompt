import { parseSource } from '../parse/parseSource';
import type { Violation } from '../Violation';
import type { SourceFile } from './findUnusedExports';

const RULE = 'unused-index-export';
const IDENTIFIER = /[A-Za-z_$][\w$]*/g;

/** Lists the names a library's `index` re-exports that no file outside the library mentions. */
export const findUnusedIndexExports = (index: SourceFile, outside: SourceFile[]): Violation[] => {
  const mentioned = new Set(outside.flatMap(({ source }) => source.match(IDENTIFIER) ?? []));
  return parseSource(index.source, index.path)
    .exports.filter(({ name }) => !mentioned.has(name))
    .map(({ name, line }) => ({
      rule: RULE,
      file: index.path,
      line,
      message: `el index reexporta "${name}" y nadie fuera de la librería lo usa`,
    }));
};
