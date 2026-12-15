import { ERROR_CODES } from '@pickprompt/common/errorCodes';

export const describeSendFailure = (error: unknown) => {
  if ((error as Error).message === ERROR_CODES.agentAbsent) return 'Sin agente conectado: no se envió';
  return 'No se pudo enviar al servidor';
};
