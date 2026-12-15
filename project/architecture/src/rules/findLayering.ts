import { parseSource } from '../parse/parseSource';
import { resolveImport } from '../paths/resolveImport';
import type { Violation } from '../Violation';

const RULE = 'layering';
const LAYERS = [
  { root: 'ui/src/lib/', allowed: ['ui/src/lib/'] },
  { root: 'ui/src/components/', allowed: ['ui/src/components/', 'ui/src/lib/'] },
  { root: 'ui/src/global-store/', allowed: ['ui/src/global-store/', 'ui/src/lib/'] },
  {
    root: 'ui/src/components-app/',
    allowed: ['ui/src/components-app/', 'ui/src/components/', 'ui/src/global-store/', 'ui/src/lib/'],
  },
];

/** Lists the imports of a `ui` file that reach a layer it must not know: libraries see only libraries, components see components and libraries, the global store sees the store and libraries, and app components also see the store. */
export const findLayering = (file: string, source: string): Violation[] => {
  const layer = LAYERS.find(({ root }) => file.startsWith(root));
  if (!layer) return [];
  return parseSource(source, file).imports.flatMap(({ specifier, line }) => {
    const resolved = resolveImport(file, specifier);
    if (!resolved || layer.allowed.some(prefix => `${resolved}/`.startsWith(prefix))) return [];
    return [{ rule: RULE, file, line, message: `${layer.root} no puede importar ${specifier}` }];
  });
};
