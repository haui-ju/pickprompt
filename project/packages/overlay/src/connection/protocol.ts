export type ReplyStatus = 'done' | 'error' | 'answer';

export type ServerMessage =
  | { type: 'agent'; connected: boolean }
  | { type: 'reply'; id: string; status: ReplyStatus; message?: string };

export interface PickedElement {
  tag: string;
  selector: string;
}

const REPLY_STATUSES: readonly unknown[] = ['done', 'error', 'answer'];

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
  if (data.type === 'reply' && typeof data.id === 'string' && REPLY_STATUSES.includes(data.status)) {
    return {
      type: 'reply',
      id: data.id,
      status: data.status as ReplyStatus,
      message: typeof data.message === 'string' ? data.message : undefined,
    };
  }
  return undefined;
};
