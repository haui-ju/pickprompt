import { afterEach, describe, expect, it } from 'vitest';

import { readPosition } from '../../../src/lib/drag/readPosition';
import { savePosition } from '../../../src/lib/drag/savePosition';
import { toStyle } from '../../../src/lib/drag/toStyle';

afterEach(() => localStorage.clear());

describe('posición', () => {
  it('sin guardar, centra abajo y no deja salir de la ventana', () => {
    expect(readPosition()).toBeFalsy();
    expect(toStyle(undefined, 46)).toEqual({
      left: 'clamp(31px,50%,100vw - 31px)',
      bottom: 'clamp(8px,22px,100vh - 46px - 8px)',
    });
  });

  it('recuerda dónde se dejó', () => {
    savePosition({ x: 120, bottom: 40 });
    expect(readPosition()).toEqual({ x: 120, bottom: 40 });
    expect(toStyle(readPosition(), 300).left).toBe('clamp(158px,120px,100vw - 158px)');
  });
});
