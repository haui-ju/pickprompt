import { REPLY_STATUSES, type ReplyStatus } from '@pickprompt/common/replyStatus';
import type { ServerMessage } from '@pickprompt/common/serverMessage';

export const parseServerMessage = (raw: string): ServerMessage | undefined => {
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (data.type === 'agent' && typeof data.connected === 'boolean') {
    return { type: 'agent', connected: data.connected };
  }
  if (data.type === 'activity' && typeof data.id === 'string' && typeof data.text === 'string') {
    return { type: 'activity', id: data.id, text: data.text };
  }
  if (
    data.type === 'reply' &&
    typeof data.id === 'string' &&
    (REPLY_STATUSES as readonly unknown[]).includes(data.status)
  ) {
    return {
      type: 'reply',
      id: data.id,
      status: data.status as ReplyStatus,
      message: typeof data.message === 'string' ? data.message : undefined,
      blocks: Array.isArray(data.blocks) ? data.blocks : undefined,
    };
  }
  return undefined;
};
