import { z } from 'zod';

import { sourceLocationSchema } from '../element-source/sourceLocationSchema';
import { REQUEST_MODES } from './requestMode';

export const newEventSchema = z.object({
  prompt: z.string().trim().min(1),
  mode: z.enum(REQUEST_MODES).optional(),
  replyTo: z.string().optional(),
  element: z
    .object({
      tag: z.string(),
      selector: z.string().optional(),
      text: z.string().max(200).optional(),
      classes: z.array(z.string()).max(20).optional(),
      source: sourceLocationSchema.optional(),
    })
    .optional(),
});

export type NewEvent = z.infer<typeof newEventSchema>;
