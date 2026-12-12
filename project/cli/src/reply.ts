import { REPLY_STATUSES } from '@pickprompt/server';

import { CliError, request, requireSession, SERVER_HINT } from './client';

export const reply = async (cwd: string, id: string, status: string, message?: string) => {
  if (!(REPLY_STATUSES as readonly string[]).includes(status)) {
    throw new CliError(`Estado inválido "${status}". Usa: ${REPLY_STATUSES.join(', ')}`);
  }
  const session = requireSession(cwd);
  const res = await request(session, `/events/${id}/reply`, {
    method: 'POST',
    body: JSON.stringify({ status, message }),
  }).catch(() => {
    throw new CliError(SERVER_HINT);
  });
  if (res.status === 404) throw new CliError(`El evento ${id} no existe.`);
  if (res.status === 409) throw new CliError(`El evento ${id} ya fue respondido.`);
  if (!res.ok) throw new CliError(`El servidor respondió ${res.status}.`);
};
