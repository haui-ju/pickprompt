import { describe, expect, it } from 'vitest';

import { mostFrequent } from '../../../src/global-store/draft/mostFrequent';

describe('mostFrequent', () => {
  it('devuelve el valor más repetido', () => {
    expect(mostFrequent(['ask', 'normal', 'normal', 'normal'])).toBe('normal');
  });

  it('a igualdad devuelve el primero que apareció', () => {
    expect(mostFrequent(['ask', 'normal', 'ask', 'normal', 'design'])).toBe('ask');
  });

  it('sin valores devuelve undefined', () => {
    expect(mostFrequent([])).toBeUndefined();
  });
});
