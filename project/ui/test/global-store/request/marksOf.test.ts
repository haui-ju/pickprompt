import { describe, expect, it } from 'vitest';

import { marksOf } from '../../../src/global-store/request/marksOf';
import type { SentRequest } from '../../../src/global-store/request/SentRequest';

const pick = () => ({ element: document.createElement('p') }) as unknown as NonNullable<SentRequest['picks']>[number];
const request = (picks?: SentRequest['picks']) => ({ id: 'r', picks }) as unknown as SentRequest;

describe('marksOf', () => {
  it('un pedido sin picks no lleva marcas', () => {
    expect(marksOf(request(), [{ index: 1, status: 'done' }])).toBeUndefined();
  });

  it('sin resultados no lleva marcas', () => {
    expect(marksOf(request([pick()]), [])).toBeUndefined();
    expect(marksOf(request([pick()]))).toBeUndefined();
  });

  it('numera cada pick y marca como error solo el que falló', () => {
    const picks = [pick(), pick(), pick()];
    const marks = marksOf(request(picks), [
      { index: 1, status: 'done' },
      { index: 2, status: 'error' },
    ]);
    expect(marks?.map(({ label, state }) => [label, state])).toEqual([
      ['1', 'done'],
      ['2', 'error'],
      ['3', 'done'],
    ]);
    expect(marks?.[1].element).toBe(picks[1].element);
  });
});
