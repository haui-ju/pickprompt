import { expect, it } from 'vitest';

import { nextDelay } from '../../../src/lib/connection/nextDelay';

it('duplica la espera desde 0,5 s hasta un máximo de 8 s', () => {
  expect([0, 1, 2, 3, 4, 5, 9].map(nextDelay)).toEqual([500, 1000, 2000, 4000, 8000, 8000, 8000]);
});
