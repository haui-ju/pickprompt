import { describe, expect, it } from 'vitest';

import { marksOf } from '../../../src/global-store/request/marksOf';
import type { SentRequest } from '../../../src/global-store/request/SentRequest';

const pick = () => ({ element: document.createElement('p') }) as unknown as NonNullable<SentRequest['picks']>[number];
const request = (picks?: SentRequest['picks']) => ({ id: 'r', picks }) as unknown as SentRequest;

describe('marksOf', () => {
  it('un pedido sin picks no lleva marcas', () => {
    expect(marksOf(request(), 'done', [{ index: 1, status: 'done' }])).toBeUndefined();
  });

  it('sin resultados cada pick toma el estado de la respuesta', () => {
    const picks = [pick(), pick()];
    expect(marksOf(request(picks), 'done')?.map(mark => mark.state)).toEqual(['done', 'done']);
    expect(marksOf(request(picks), 'error', [])?.map(mark => mark.state)).toEqual(['error', 'error']);
  });

  it('numera cada pick y marca como error solo el que falló', () => {
    const picks = [pick(), pick(), pick()];
    const marks = marksOf(request(picks), 'partial', [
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
