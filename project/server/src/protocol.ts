import { z } from 'zod';

export const REPLY_STATUSES = ['done', 'error', 'answer'] as const;

export const newEventSchema = z.object({
  prompt: z.string().trim().min(1),
  element: z.object({ tag: z.string(), selector: z.string().optional() }).optional(),
});

export const replySchema = z.object({
  status: z.enum(REPLY_STATUSES),
  message: z.string().optional(),
});

export type NewEvent = z.infer<typeof newEventSchema>;
export type ReplyBody = z.infer<typeof replySchema>;
export type EventState = 'pending' | 'delivered' | 'done' | 'error' | 'answer';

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
  repliedAt?: number;
}

export const ERROR_CODES = {
  invalid: 'invalid_event',
  unauthorized: 'unauthorized',
  forbiddenOrigin: 'forbidden_origin',
  notFound: 'not_found',
  alreadyAnswered: 'already_answered',
  alreadyListening: 'agent_already_listening',
} as const;
