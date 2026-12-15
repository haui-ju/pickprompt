import { basename } from 'node:path/posix';

import { parseSource } from '../parse/parseSource';
import type { Violation } from '../Violation';
import type { SourceFile } from './findUnusedExports';

const RULE = 'unregistered-styles';
const REGISTER_CALL = /\bregisterStyles\(/g;

/** Lists the `.css` files of a component folder that its `index.tsx` does not import, and the missing `registerStyles` calls. */
export const findUnregisteredStyles = (folder: string, cssFiles: string[], index?: SourceFile): Violation[] => {
  if (!index || !cssFiles.length) return [];
  const imported = new Set(parseSource(index.source, index.path).imports.map(({ specifier }) => basename(specifier)));
  const notImported = cssFiles.filter(css => !imported.has(basename(css)));
  const calls = index.source.match(REGISTER_CALL)?.length ?? 0;
  const missing = notImported.map(css => ({
    rule: RULE,
    file: `${folder}/${basename(css)}`,
    message: 'el index.tsx no importa este CSS',
  }));
  if (calls >= cssFiles.length) return missing;
  return [
    ...missing,
    {
      rule: RULE,
      file: index.path,
      message: `llama ${calls} veces a registerStyles y hay ${cssFiles.length} archivos CSS`,
    },
  ];
};
