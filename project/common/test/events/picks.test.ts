import { describe, expect, it } from 'vitest';

import { newEventSchema } from '../../src/events/newEventSchema';
import { summarizePicks } from '../../src/events/summarizePicks';

const pick = (prompt: string) => ({ prompt, element: { tag: 'p' } });

const eventWith = (count: number) => ({
  prompt: 'x',
  picks: Array.from({ length: count }, (_, index) => pick(`cambio ${index}`)),
});

describe('picks del evento', () => {
  it('acepta de 2 a 12 picks', () => {
    expect(newEventSchema.safeParse(eventWith(2)).success).toBe(true);
    expect(newEventSchema.safeParse(eventWith(12)).success).toBe(true);
  });

  it('rechaza un pick suelto y más de 12', () => {
    expect(newEventSchema.safeParse(eventWith(1)).success).toBe(false);
    expect(newEventSchema.safeParse(eventWith(13)).success).toBe(false);
  });

  it('rechaza un pick sin texto o sin elemento', () => {
    expect(newEventSchema.safeParse({ prompt: 'x', picks: [pick(' '), pick('a')] }).success).toBe(false);
    expect(newEventSchema.safeParse({ prompt: 'x', picks: [{ prompt: 'a' }, pick('b')] }).success).toBe(false);
  });
});

describe('un mensaje para todos los picks', () => {
  it('acepta picks sin texto propio cuando el evento trae el mensaje común', () => {
    const bare = { element: { tag: 'p' } };
    expect(newEventSchema.safeParse({ prompt: 'hazlos más grandes', picks: [bare, bare] }).success).toBe(true);
  });
});

describe('summarizePicks', () => {
  it('numera los picks en orden', () => {
    expect(summarizePicks([pick('uno'), pick('dos')])).toBe('1. uno\n2. dos');
  });
});
