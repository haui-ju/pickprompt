import type { NewEvent } from './newEventSchema';
import type { ReplyStatus } from './replyStatus';

export type EventState = 'pending' | 'delivered' | ReplyStatus;

export interface PromptEvent {
  id: string;
  type: 'prompt';
  prompt: string;
  element?: NewEvent['element'];
  state: EventState;
  message?: string;
  reason?: string;
  createdAt: number;
  deliveredAt?: number;
  activeAt?: number;
  repliedAt?: number;
}
