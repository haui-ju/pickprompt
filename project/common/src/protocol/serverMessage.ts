import type { AnswerBlock } from '../answer/AnswerBlock';
import type { Activity } from '../events/activity';
import type { ReplyStatus } from '../events/replyStatus';

export type ServerMessage =
  | { type: 'agent'; connected: boolean }
  | ({ type: 'activity'; id: string } & Activity)
  | { type: 'reply'; id: string; status: ReplyStatus; message?: string; blocks?: AnswerBlock[] };
