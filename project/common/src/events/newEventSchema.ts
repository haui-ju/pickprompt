import { z } from 'zod';

import { INSERT_POSITIONS } from '../templates/insertPositions';
import { MAX_ATTACHMENTS } from './attachmentLimits';
import { attachmentSchema } from './attachmentSchema';
import { elementSchema } from './elementSchema';
import { logSchema } from './logSchema';
import { MAX_PICKS, MIN_PICKS, pickSchema } from './pickSchema';

export const newEventSchema = z.object({
  prompt: z.string().trim().min(1),
  template: z.string().optional(),
  page: z
    .string()
    .transform(path => path.split(/[?#]/)[0])
    .optional(),
  replyTo: z.string().optional(),
  retryOf: z.string().optional(),
  rerunOf: z.string().optional(),
  position: z.enum(INSERT_POSITIONS).optional(),
  element: elementSchema.optional(),
  attachments: z.array(attachmentSchema).max(MAX_ATTACHMENTS).optional(),
  logs: logSchema.optional(),
  picks: z.array(pickSchema).min(MIN_PICKS).max(MAX_PICKS).optional(),
});

export type NewEvent = z.infer<typeof newEventSchema>;
