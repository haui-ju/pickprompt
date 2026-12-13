import { describe, expect, it } from 'vitest';

import { newEventSchema } from '../../src/events/newEventSchema';
import {
  DEFAULT_STYLE_PROPERTIES,
  MAX_STYLE_PROPERTIES,
  resolveStyleProperties,
} from '../../src/templates/styleProperties';

describe('resolveStyleProperties', () => {
  it('true usa el conjunto por defecto y false o ausente no pide nada', () => {
    expect(resolveStyleProperties(true)).toEqual(DEFAULT_STYLE_PROPERTIES);
    expect(resolveStyleProperties(false)).toBeUndefined();
    expect(resolveStyleProperties()).toBeUndefined();
  });

  it('acepta una lista separada por comas o un arreglo', () => {
    expect(resolveStyleProperties('color, padding')).toEqual(['color', 'padding']);
    expect(resolveStyleProperties(['font-size', 'margin'])).toEqual(['font-size', 'margin']);
  });

  it('descarta lo que no es un nombre de propiedad y limita la cantidad', () => {
    expect(resolveStyleProperties('color; x, Padding, margin')).toEqual(['margin']);
    const many = Array.from({ length: 50 }, () => 'color');
    expect(resolveStyleProperties(many)).toHaveLength(MAX_STYLE_PROPERTIES);
  });
});

describe('element.styles', () => {
  it('se acepta como mapa de textos y se rechaza si un valor no es texto', () => {
    expect(newEventSchema.safeParse({ prompt: 'x', element: { tag: 'p', styles: { color: 'red' } } }).success).toBe(
      true,
    );
    expect(newEventSchema.safeParse({ prompt: 'x', element: { tag: 'p', styles: { color: 1 } } }).success).toBe(false);
  });
});
