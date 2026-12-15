import { describe, expect, it } from 'vitest';

import { findUnusedIndexExports } from '../../src/rules/findUnusedIndexExports';

const index = {
  path: 'ui/src/lib/pick/index.ts',
  source: "export { startPick } from './startPick';\nexport { lonely } from './lonely';\n",
};
const app = { path: 'ui/src/app/App.tsx', source: "import { startPick } from '../lib/pick';\n" };

describe('findUnusedIndexExports', () => {
  it('marca el nombre que ningún archivo fuera de la librería usa', () => {
    expect(findUnusedIndexExports(index, [app]).map(({ message, line }) => [line, message])).toEqual([
      [2, 'el index reexporta "lonely" y nadie fuera de la librería lo usa'],
    ]);
  });

  it('acepta cuando todo lo que reexporta se usa fuera', () => {
    const consumer = { path: 'ui/src/app/B.tsx', source: "import { lonely } from '../lib/pick';\n" };
    expect(findUnusedIndexExports(index, [app, consumer])).toEqual([]);
  });
});
