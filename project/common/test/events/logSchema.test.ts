import { describe, expect, it } from 'vitest';

import { MAX_LOG_LENGTH, MAX_LOGS } from '../../src/events/logLimits';
import { newEventSchema } from '../../src/events/newEventSchema';

const parse = (logs: unknown) => newEventSchema.safeParse({ prompt: 'x', logs });

describe('logs del evento', () => {
  it('acepta mensajes con nivel y texto', () => {
    expect(parse([{ level: 'error', text: 'app: falló' }]).success).toBe(true);
  });

  it('son opcionales', () => {
    expect(newEventSchema.safeParse({ prompt: 'x' }).success).toBe(true);
  });

  it.each([
    ['con un nivel desconocido', [{ level: 'trace', text: 'a' }]],
    ['con un texto demasiado largo', [{ level: 'log', text: 'a'.repeat(MAX_LOG_LENGTH + 1) }]],
    ['con demasiadas entradas', Array(MAX_LOGS + 1).fill({ level: 'log', text: 'a' })],
  ])('rechaza logs %s', (_name, logs) => {
    expect(parse(logs).success).toBe(false);
  });
});
