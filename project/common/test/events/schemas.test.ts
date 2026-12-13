import { describe, expect, it } from 'vitest';

import { newEventSchema } from '../../src/events/newEventSchema';
import { replySchema } from '../../src/events/replySchema';

describe('newEventSchema', () => {
  it('acepta un prompt con elemento opcional', () => {
    expect(newEventSchema.safeParse({ prompt: 'di hola' }).success).toBe(true);
    expect(newEventSchema.safeParse({ prompt: 'x', element: { tag: 'button', selector: '#a' } }).success).toBe(true);
  });

  it('rechaza prompt vacío, ausente o de otro tipo', () => {
    expect(newEventSchema.safeParse({ prompt: '   ' }).success).toBe(false);
    expect(newEventSchema.safeParse({}).success).toBe(false);
    expect(newEventSchema.safeParse({ prompt: 5 }).success).toBe(false);
  });

  it('rechaza un elemento sin etiqueta', () => {
    expect(newEventSchema.safeParse({ prompt: 'x', element: { selector: '#a' } }).success).toBe(false);
  });
});

describe('replySchema', () => {
  it('acepta los tres estados', () => {
    for (const status of ['done', 'error', 'answer']) {
      expect(replySchema.safeParse({ status, message: 'ok' }).success).toBe(true);
    }
  });

  it('rechaza estados desconocidos y mensajes de tipo incorrecto', () => {
    expect(replySchema.safeParse({ status: 'maybe' }).success).toBe(false);
    expect(replySchema.safeParse({ status: 'done', message: 1 }).success).toBe(false);
  });
});
