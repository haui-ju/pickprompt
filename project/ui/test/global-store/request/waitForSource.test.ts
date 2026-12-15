import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { waitForSource } from '../../../src/global-store/request/waitForSource';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('waitForSource', () => {
  it('devuelve la fuente si llega antes del límite', async () => {
    const source = { file: 'a.tsx', line: 3 } as never;
    expect(await waitForSource(Promise.resolve(source))).toBe(source);
  });

  it('se rinde a los 500 ms y no bloquea el envío', async () => {
    const result = waitForSource(new Promise(() => {}));
    await vi.advanceTimersByTimeAsync(499);
    let settled = false;
    void result.then(() => (settled = true));
    await vi.advanceTimersByTimeAsync(0);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await result).toBeUndefined();
  });
});
