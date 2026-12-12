import type { Activity } from './activity';
import type { ReplyStatus } from './replyStatus';

export type ServerMessage =
  | { type: 'agent'; connected: boolean }
  | ({ type: 'activity'; id: string } & Activity)
  | { type: 'reply'; id: string; status: ReplyStatus; message?: string };
