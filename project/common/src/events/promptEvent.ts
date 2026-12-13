import type { AnswerBlock } from '../answer/AnswerBlock';
import type { InsertPosition } from '../templates/insertPositions';
import type { NewEvent } from './newEventSchema';
import type { ReplyStatus } from './replyStatus';

export type EventState = 'pending' | 'delivered' | 'interrupted' | ReplyStatus;

export interface PromptEvent {
  id: string;
  type: 'prompt';
  prompt: string;
  template: string;
  page?: string;
  replyTo?: string;
  retryOf?: string;
  position?: InsertPosition;
  element?: NewEvent['element'];
  state: EventState;
  message?: string;
  blocks?: AnswerBlock[];
  reason?: string;
  createdAt: number;
  deliveredAt?: number;
  repliedAt?: number;
}
