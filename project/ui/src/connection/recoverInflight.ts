import type { ReplyStatus } from '@pickprompt/common/replyStatus';
import type { ServerMessage } from '@pickprompt/common/serverMessage';

import type { Connection } from './Connection';

const FINAL_STATES: readonly string[] = ['done', 'error', 'answer', 'question', 'partial'];

export const recoverInflight = async (
  connection: Pick<Connection, 'getEvent'>,
  ids: string[],
  emit: (message: ServerMessage) => void,
) => {
  await Promise.all(
    ids.map(async id => {
      const event = await connection.getEvent(id).catch(() => undefined);
      if (!event || event.state === 'interrupted') return emit({ type: 'interrupted', id });
      if (!FINAL_STATES.includes(event.state)) return;
      const message = event.message ?? event.reason;
      emit({
        type: 'reply',
        id,
        status: event.state as ReplyStatus,
        message,
        blocks: event.blocks,
        pickResults: event.pickResults,
      });
    }),
  );
};
