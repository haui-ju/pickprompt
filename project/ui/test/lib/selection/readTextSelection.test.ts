import { afterEach, describe, expect, it } from 'vitest';

import { readTextSelection } from '../../../src/lib/selection/readTextSelection';

const stubCaret = (positions: Record<string, { node: Node; offset: number }>) => {
  document.caretPositionFromPoint = ((x: number) => {
    const { node, offset } = positions[x]!;
    return { offsetNode: node, offset };
  }) as never;
};

afterEach(() => {
  document.body.innerHTML = '';
  Reflect.deleteProperty(document, 'caretPositionFromPoint');
});

describe('readTextSelection', () => {
  const setup = () => {
    document.body.innerHTML = '<h1>Bienvenido   a tu hotel</h1>';
    const heading = document.querySelector('h1')!;
    return { heading, text: heading.firstChild! };
  };

  it('devuelve el fragmento entre los dos puntos y su elemento', () => {
    const { heading, text } = setup();
    stubCaret({ 1: { node: text, offset: 0 }, 2: { node: text, offset: 17 } });
    const selection = readTextSelection(document, { x: 1, y: 0 }, { x: 2, y: 0 });
    expect(selection).toMatchObject({ element: heading, selection: { kind: 'text', text: 'Bienvenido a tu' } });
    expect(selection?.range?.toString()).toBe('Bienvenido   a tu');
  });

  it('arrastrando hacia atrás obtiene el mismo fragmento', () => {
    const { text } = setup();
    stubCaret({ 1: { node: text, offset: 17 }, 2: { node: text, offset: 0 } });
    expect(readTextSelection(document, { x: 1, y: 0 }, { x: 2, y: 0 })?.selection).toEqual({
      kind: 'text',
      text: 'Bienvenido a tu',
    });
  });

  it('no devuelve nada cuando entre los puntos no hay texto', () => {
    const { text } = setup();
    stubCaret({ 1: { node: text, offset: 4 }, 2: { node: text, offset: 4 } });
    expect(readTextSelection(document, { x: 1, y: 0 }, { x: 2, y: 0 })).toBeUndefined();
  });

  it('no devuelve nada si el navegador no resuelve los puntos', () => {
    setup();
    expect(readTextSelection(document, { x: 1, y: 0 }, { x: 2, y: 0 })).toBeUndefined();
  });

  it('acota el fragmento largo', () => {
    document.body.innerHTML = `<p>${'a'.repeat(900)}</p>`;
    const text = document.querySelector('p')!.firstChild!;
    stubCaret({ 1: { node: text, offset: 0 }, 2: { node: text, offset: 900 } });
    expect(readTextSelection(document, { x: 1, y: 0 }, { x: 2, y: 0 })?.selection).toMatchObject({
      text: 'a'.repeat(500),
    });
  });
});
