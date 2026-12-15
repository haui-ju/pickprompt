import { parseSource } from '../parse/parseSource';
import type { Violation } from '../Violation';

const RULE = 'main-symbol';
const CONSTANT_NAME = /^[A-Z][A-Z0-9_]*$/;
const EXEMPT_FILES = /(^|\/)index\.ts$|\.(controller|service)\.ts$/;

/** Lists the files that export more than one main value (a function, class or schema); constants and types do not count. */
export const findMainSymbols = (file: string, source: string): Violation[] => {
  if (EXEMPT_FILES.test(file)) return [];
  const mains = parseSource(source, file)
    .exports.filter(({ kind, name }) => kind === 'value' && !CONSTANT_NAME.test(name))
    .map(({ name }) => name);
  if (mains.length < 2) return [];
  return [{ rule: RULE, file, message: `exporta ${mains.length} símbolos principales: ${mains.join(', ')}` }];
};
