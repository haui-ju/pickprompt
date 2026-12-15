import { describe, expect, it } from 'vitest';

import type { Live } from '../../../src/global-store/request/addActivity';
import { endedLive } from '../../../src/global-store/request/endedLive';

const live: Live = { startedAt: 10, steps: ['leyendo'], waiting: 'permiso' };

describe('endedLive', () => {
  it('cierra la actividad del pedido en curso y quita lo que esperaba', () => {
    expect(endedLive({ live, liveId: 'a' }, 'a', 99)).toEqual({
      startedAt: 10,
      steps: ['leyendo'],
      waiting: undefined,
      endedAt: 99,
    });
  });

  it('deja la actividad como está si el pedido que termina no es el que se mostraba', () => {
    expect(endedLive({ live, liveId: 'a' }, 'b', 99)).toBe(live);
  });

  it('sin actividad no devuelve nada', () => {
    expect(endedLive({}, 'a', 99)).toBeUndefined();
  });
});
