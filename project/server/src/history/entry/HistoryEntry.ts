import { elementSchema } from '@pickprompt/common/elementSchema';
import { PICK_STATUSES } from '@pickprompt/common/pickResult';
import { sourceLocationSchema } from '@pickprompt/common/sourceLocationSchema';
import { z } from 'zod';

const fileSchema = z.object({ file: z.string(), line: z.number().optional(), note: z.string().optional() });

export const HISTORY_STATES = [
  'pending',
  'delivered',
  'interrupted',
  'cancelled',
  'done',
  'error',
  'answer',
  'question',
  'partial',
] as const;

const exchangeSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  replyTo: z.string().optional(),
  retryOf: z.string().optional(),
  position: z.string().optional(),
  state: z.enum(HISTORY_STATES),
  createdAt: z.number(),
  deliveredAt: z.number().optional(),
  repliedAt: z.number().optional(),
  responseMs: z.number().optional(),
  steps: z.array(z.object({ at: z.number(), text: z.string() })),
  message: z.string().optional(),
  summary: z.string().optional(),
  reason: z.string().optional(),
  blocks: z.array(z.looseObject({ type: z.string() })).optional(),
  files: z.array(fileSchema),
});

const attachmentEntrySchema = z.object({
  name: z.string(),
  kind: z.enum(['image', 'file']),
  path: z.string(),
  pick: z.number().optional(),
});

const pickEntrySchema = z.object({
  index: z.number(),
  prompt: z.string().optional(),
  template: z.string().optional(),
  position: z.string().optional(),
  element: elementSchema,
  status: z.enum(PICK_STATUSES).optional(),
  message: z.string().optional(),
});

export const historyEntrySchema = z.object({
  id: z.string(),
  createdAt: z.number(),
  template: z.string(),
  page: z.string().optional(),
  element: z
    .object({
      tag: z.string(),
      selector: z.string().optional(),
      text: z.string().optional(),
      source: sourceLocationSchema.optional(),
    })
    .optional(),
  picks: z.array(pickEntrySchema).optional(),
  attachments: z.array(attachmentEntrySchema).optional(),
  state: z.enum(HISTORY_STATES),
  exchanges: z.array(exchangeSchema).min(1),
});

export type HistoryPick = z.infer<typeof pickEntrySchema>;
export type HistoryExchange = z.infer<typeof exchangeSchema>;
export type HistoryEntry = z.infer<typeof historyEntrySchema>;
export type HistoryState = (typeof HISTORY_STATES)[number];
