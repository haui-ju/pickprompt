import { parseSource } from '../parse/parseSource';
import type { Violation } from '../Violation';

export interface SourceFile {
  path: string;
  source: string;
}

const RULE = 'unused-export';
const IDENTIFIER = /[A-Za-z_$][\w$]*/g;

const identifiersOf = (source: string) => new Set(source.match(IDENTIFIER));

/** Lists the exports of the checked files that no other file in `all` mentions by name. */
export const findUnusedExports = (checked: SourceFile[], all: SourceFile[]): Violation[] => {
  const mentions = all.map(({ path, source }) => ({ path, names: identifiersOf(source) }));
  return checked.flatMap(({ path, source }) =>
    parseSource(source, path)
      .exports.filter(({ name }) => name !== 'default')
      .filter(({ name }) => !mentions.some(file => file.path !== path && file.names.has(name)))
      .map(({ name, line }) => ({
        rule: RULE,
        file: path,
        line,
        message: `"${name}" no lo importa ningún otro archivo`,
      })),
  );
};
