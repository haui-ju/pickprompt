import type { ReplyStatus } from './replyStatus';

export type ServerMessage =
  { type: 'agent'; connected: boolean } | { type: 'reply'; id: string; status: ReplyStatus; message?: string };
