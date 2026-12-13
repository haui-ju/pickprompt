import { describe, expect, it } from 'vitest';

import { newEventSchema } from '../../src/events/newEventSchema';
import { rawFrameSchema } from '../../src/element-source/rawFrameSchema';
import { sourceLocationSchema } from '../../src/element-source/sourceLocationSchema';

describe('esquemas de ubicación', () => {
  it('acepta un rastro con posición directa o en bruto', () => {
    expect(rawFrameSchema.safeParse({ location: { file: '/app/A.tsx', line: 3 } }).success).toBe(true);
    expect(rawFrameSchema.safeParse({ component: 'A', stack: 'at A (file:///a.js:1:1)' }).success).toBe(true);
    expect(rawFrameSchema.safeParse({ location: { file: 'a', line: 0 } }).success).toBe(false);
  });

  it('exige una precisión conocida', () => {
    expect(sourceLocationSchema.safeParse({ component: 'A', precision: 'component' }).success).toBe(true);
    expect(sourceLocationSchema.safeParse({ file: 'a', precision: 'maybe' }).success).toBe(false);
  });

  it('el evento conserva texto, clases y ubicación del elemento', () => {
    const element = {
      tag: 'button',
      selector: '#save',
      text: 'Guardar',
      classes: ['primary'],
      source: { file: 'app/A.tsx', line: 3, precision: 'line' },
    };
    expect(newEventSchema.parse({ prompt: 'x', element }).element).toEqual(element);
  });
});
