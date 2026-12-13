import type { AnswerBlock } from '../answer/AnswerBlock';
import type { NewEvent } from './newEventSchema';
import type { ReplyStatus } from './replyStatus';
import type { RequestMode } from './requestMode';

export type EventState = 'pending' | 'delivered' | ReplyStatus;

export interface PromptEvent {
  id: string;
  type: 'prompt';
  prompt: string;
  mode: RequestMode;
  replyTo?: string;
  element?: NewEvent['element'];
  state: EventState;
  message?: string;
  blocks?: AnswerBlock[];
  reason?: string;
  createdAt: number;
  deliveredAt?: number;
  activeAt?: number;
  repliedAt?: number;
}
