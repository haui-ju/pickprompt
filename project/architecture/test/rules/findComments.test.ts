import { describe, expect, it } from 'vitest';

import { findComments } from '../../src/rules/findComments';

describe('findComments', () => {
  it('marca un comentario de línea con su archivo y su línea', () => {
    expect(findComments('a.ts', 'const a = 1;\n// nota\n')).toEqual([
      { rule: 'no-comments', file: 'a.ts', line: 2, message: 'el código no lleva comentarios' },
    ]);
  });

  it('acepta el JSDoc justo encima de un export', () => {
    expect(findComments('a.ts', '/** Suma. */\nexport const sum = (a: number) => a;\n')).toEqual([]);
  });

  it('marca un JSDoc dentro del cuerpo de una función', () => {
    const source = 'export const f = () => {\n  /** dentro */\n  return 1;\n};\n';
    expect(findComments('a.ts', source).map(({ line }) => line)).toEqual([2]);
  });

  it('marca un JSDoc sobre algo que no es un export', () => {
    expect(findComments('a.ts', '/** privado */\nconst a = 1;\n')).toHaveLength(1);
  });

  it('acepta las directivas de herramientas', () => {
    const source =
      '// @ts-expect-error probado\nconst a: number = "x";\n// oxlint-disable-next-line no-console\nconsole.log(a);\n';
    expect(findComments('a.ts', source)).toEqual([]);
  });

  it('no confunde una barra doble dentro de una cadena con un comentario', () => {
    expect(findComments('a.ts', "export const url = 'http://localhost';\n")).toEqual([]);
  });
});
