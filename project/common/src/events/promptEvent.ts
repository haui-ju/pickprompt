import type { AnswerBlock } from '../answer/AnswerBlock';
import type { InsertPosition } from '../templates/insertPositions';
import type { SavedAttachment } from './attachmentSchema';
import type { NewEvent } from './newEventSchema';
import type { PickResult } from './pickResult';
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
  rerunOf?: string;
  position?: InsertPosition;
  element?: NewEvent['element'];
  picks?: NewEvent['picks'];
  pickResults?: PickResult[];
  attachments?: SavedAttachment[];
  logs?: NewEvent['logs'];
  state: EventState;
  message?: string;
  blocks?: AnswerBlock[];
  reason?: string;
  createdAt: number;
  deliveredAt?: number;
  repliedAt?: number;
}
