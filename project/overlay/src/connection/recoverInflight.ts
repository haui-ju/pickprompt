import type { Connection } from './Connection';
import type { ReplyStatus, ServerMessage } from './protocol';

const FINAL_STATES: readonly string[] = ['done', 'error', 'answer'];
export const RESTART_MESSAGE = 'Servidor reiniciado';

export const recoverInflight = async (
  connection: Pick<Connection, 'getEvent'>,
  ids: string[],
  emit: (message: ServerMessage) => void,
) => {
  await Promise.all(
    ids.map(async id => {
      const event = await connection.getEvent(id).catch(() => undefined);
      if (!event) return emit({ type: 'reply', id, status: 'error', message: RESTART_MESSAGE });
      if (!FINAL_STATES.includes(event.state)) return;
      emit({ type: 'reply', id, status: event.state as ReplyStatus, message: event.message ?? event.reason });
    }),
  );
};
