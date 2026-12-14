import { describe, expect, it } from 'vitest';

import { elementSchema } from '../../src/events/elementSchema';
import { MAX_AREA_ELEMENTS, MAX_SELECTED_TEXT } from '../../src/events/selectionLimits';

describe('selection del elemento', () => {
  it('acepta un fragmento de texto', () => {
    const element = { tag: 'h1', selection: { kind: 'text', text: 'Bienvenido a' } };
    expect(elementSchema.parse(element)).toEqual(element);
  });

  it('acepta un área con los elementos que cruza', () => {
    const element = { tag: 'main', selection: { kind: 'area', width: 320, height: 120, elements: ['main > p'] } };
    expect(elementSchema.parse(element)).toEqual(element);
  });

  it.each([
    ['sin ancho', { kind: 'area', width: 0, height: 10, elements: [] }],
    ['con medidas decimales', { kind: 'area', width: 1.5, height: 10, elements: [] }],
    [
      'con demasiados elementos',
      { kind: 'area', width: 10, height: 10, elements: Array(MAX_AREA_ELEMENTS + 1).fill('p') },
    ],
  ])('rechaza un área %s', (_name, selection) => {
    expect(elementSchema.safeParse({ tag: 'main', selection }).success).toBe(false);
  });

  it('es opcional', () => {
    expect(elementSchema.safeParse({ tag: 'h1' }).success).toBe(true);
  });

  it.each([
    ['sin texto', { kind: 'text', text: '' }],
    ['demasiado largo', { kind: 'text', text: 'a'.repeat(MAX_SELECTED_TEXT + 1) }],
    ['de un tipo desconocido', { kind: 'otro', text: 'a' }],
  ])('rechaza un fragmento %s', (_name, selection) => {
    expect(elementSchema.safeParse({ tag: 'h1', selection }).success).toBe(false);
  });
});
