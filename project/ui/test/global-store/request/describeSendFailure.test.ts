import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import { describe, expect, it } from 'vitest';

import { describeSendFailure } from '../../../src/global-store/request/describeSendFailure';

describe('describeSendFailure', () => {
  it('avisa de que no hay agente conectado', () => {
    expect(describeSendFailure(new Error(ERROR_CODES.agentAbsent))).toBe('Sin agente conectado: no se envió');
  });

  it('para cualquier otro fallo avisa de que no se pudo enviar', () => {
    expect(describeSendFailure(new Error('down'))).toBe('No se pudo enviar al servidor');
  });
});
