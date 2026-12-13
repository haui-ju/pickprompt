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
  if (data.type === 'queue' && Array.isArray(data.waiting)) {
    const active = typeof data.active === 'string' ? data.active : undefined;
    return { type: 'queue', active, waiting: data.waiting.filter(id => typeof id === 'string') };
  }
  if (data.type === 'interrupted' && typeof data.id === 'string') return { type: 'interrupted', id: data.id };
  if (data.type === 'activity' && typeof data.id === 'string' && typeof data.text === 'string') {
    return { type: 'activity', id: data.id, text: data.text, waiting: data.waiting === true ? true : undefined };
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
      pickResults: Array.isArray(data.pickResults) ? data.pickResults : undefined,
    };
  }
  return undefined;
};
