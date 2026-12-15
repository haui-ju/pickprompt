import { describe, expect, it } from 'vitest';

import { identifiersOf } from '../../src/parse/identifiersOf';

describe('identifiersOf', () => {
  it('lista los nombres distintos que menciona un código', () => {
    expect([...identifiersOf('const a = b + a; export function c$() { return _d; }')].sort()).toEqual(
      ['_d', 'a', 'b', 'c$', 'const', 'export', 'function', 'return'].sort(),
    );
  });

  it('devuelve el mismo resultado para el mismo código', () => {
    const source = 'const x = 1;';
    expect(identifiersOf(source)).toBe(identifiersOf(source));
  });
});
