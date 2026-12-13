import { describe, expect, it } from 'vitest';

import { placeNear } from '../../src/app/AnswerPanel/placeNear';

const view = { width: 1000, height: 800 };

describe('placeNear', () => {
  it.each([
    ['debajo', { top: 100, left: 50, width: 100, height: 40 }, { left: '50px', top: '148px', maxHeight: '636px' }],
    ['encima', { top: 700, left: 900, width: 80, height: 40 }, { left: '524px', bottom: '108px', maxHeight: '676px' }],
    ['centrada', { top: 100, left: 0, width: 1000, height: 650 }, { left: '16px', top: '16px', maxHeight: '768px' }],
  ])('se coloca %s sin salirse de la pantalla', (_where, rect, expected) => {
    expect(placeNear(rect, view)).toEqual({ width: '460px', ...expected });
  });
});
