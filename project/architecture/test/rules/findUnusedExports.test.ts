import { describe, expect, it } from 'vitest';

import { findUnusedExports } from '../../src/rules/findUnusedExports';

const provider = {
  path: 'provider.ts',
  source: 'export const used = 1;\nexport const lonely = 2;\nexport type Shape = {};\n',
};
const consumer = {
  path: 'consumer.ts',
  source: "import { used, type Shape } from './provider';\nexport const run = () => used;\n",
};

describe('findUnusedExports', () => {
  it('marca el export que ningún otro archivo menciona', () => {
    const names = findUnusedExports([provider], [provider, consumer]).map(({ message }) => message);
    expect(names).toEqual(['"lonely" no lo importa ningún otro archivo']);
  });

  it('no cuenta como uso el nombre mencionado en el mismo archivo', () => {
    const alone = { path: 'alone.ts', source: 'export const helper = 1;\nexport const main = () => helper;\n' };
    expect(findUnusedExports([alone], [alone, consumer]).map(({ line }) => line)).toEqual([1, 2]);
  });

  it('acepta el export que usa solo una prueba', () => {
    const spec = { path: 'provider.test.ts', source: "import { lonely } from './provider';\n" };
    expect(findUnusedExports([provider], [provider, consumer, spec])).toEqual([]);
  });
});
