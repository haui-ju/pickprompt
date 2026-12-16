import { describe, expect, it } from 'vitest';

import { boundsOf, type Measurable } from '../../../src/lib/geometry';

const at = (left: number, top: number, width: number, height: number, isConnected = true) => {
  const rect = { left, top, width, height };
  return {
    rect,
    isConnected,
    getBoundingClientRect: () => new DOMRect(rect.left, rect.top, rect.width, rect.height),
  };
};

const boxOf = (element: Measurable) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left, top, width, height };
};

describe('boundsOf', () => {
  it('con un elemento devuelve su caja', () => {
    expect(boxOf(boundsOf([at(10, 20, 30, 40)]))).toEqual({ left: 10, top: 20, width: 30, height: 40 });
  });

  it('con varios devuelve la caja que los engloba a todos', () => {
    const bounds = boundsOf([at(10, 20, 30, 40), at(100, 5, 10, 10), at(0, 90, 5, 5)]);
    expect(boxOf(bounds)).toEqual({ left: 0, top: 5, width: 110, height: 90 });
  });

  it('sigue a los elementos cuando se mueven', () => {
    const moving = at(0, 0, 10, 10);
    const bounds = boundsOf([moving]);
    moving.rect.top = 50;
    expect(boxOf(bounds).top).toBe(50);
  });

  it('no cuenta los elementos que ya no están en la página', () => {
    expect(boxOf(boundsOf([at(10, 10, 10, 10), at(0, 0, 500, 500, false)]))).toEqual({
      left: 10,
      top: 10,
      width: 10,
      height: 10,
    });
  });
});
