import { describe, expect, it } from 'vitest';

import { parseSource } from '../../src/parse/parseSource';

describe('parseSource', () => {
  it('lee los comentarios con su tipo y su línea', () => {
    const { comments } = parseSource('const a = 1;\n// nota\n/* otra */\n');
    expect(comments.map(({ kind, line }) => [kind, line])).toEqual([
      ['line', 2],
      ['block', 3],
    ]);
  });

  it('distingue exports de valor y de tipo, incluidas las listas y las variables', () => {
    const { exports } = parseSource(
      'export const A = 1, b = 2;\nexport function f() {}\nexport type T = string;\nexport interface I {}\nconst g = 1;\nexport { g as h };\nexport type { T as U };\n',
    );
    expect(exports.map(({ name, kind }) => `${kind}:${name}`)).toEqual([
      'value:A',
      'value:b',
      'value:f',
      'type:T',
      'type:I',
      'value:h',
      'type:U',
    ]);
  });

  it('cuenta el export por defecto como un valor', () => {
    expect(parseSource('export default 1;\n').exports).toEqual([{ name: 'default', kind: 'value', line: 1 }]);
  });

  it('lee los imports y las reexportaciones con su línea, sin los exports locales', () => {
    const { imports } = parseSource(
      "import { a } from './a';\nimport type { B } from '../b';\nexport { c } from './c';\nexport const d = 1;\n",
    );
    expect(imports).toEqual([
      { specifier: './a', line: 1 },
      { specifier: '../b', line: 2 },
      { specifier: './c', line: 3 },
    ]);
  });
});
