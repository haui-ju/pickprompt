import { beforeEach, describe, expect, it } from 'vitest';

import { outcomeStore } from '../../../src/global-store/request/outcomeStore';
import { requestStore } from '../../../src/global-store/request/requestStore';
import { runSending } from '../../../src/global-store/request/runSending';

beforeEach(() => {
  requestStore.setState(requestStore.getInitialState(), true);
  outcomeStore.setState(outcomeStore.getInitialState(), true);
});

const target = document.createElement('p');

describe('runSending', () => {
  it('marca el envío en curso mientras trabaja y lo libera al terminar', async () => {
    let during: unknown;
    const done = runSending(target, async () => {
      during = [requestStore.getState().sending, outcomeStore.getState().result?.message];
    });
    expect(await done).toBe(true);
    expect(during).toEqual([true, 'Enviando…']);
    expect(requestStore.getState().sending).toBe(false);
  });

  it('si falla lo cuenta en el resultado y también libera el envío', async () => {
    expect(await runSending(target, () => Promise.reject(new Error('down')))).toBe(false);
    expect(outcomeStore.getState().result).toEqual({ status: 'failed', message: 'No se pudo enviar al servidor' });
    expect(requestStore.getState().sending).toBe(false);
  });

  it('la tarjeta acompaña al elemento desde que se envía, salvo que otro pedido esté en curso', async () => {
    await runSending(target, async () => {});
    expect(outcomeStore.getState().cardTarget).toBe(target);
    outcomeStore.setState({ live: { startedAt: 0, steps: [] } });
    await runSending(document.createElement('div'), async () => {});
    expect(outcomeStore.getState().cardTarget).toBe(target);
  });
});
