import { savedAttachmentSchema } from '@pickprompt/common/savedAttachmentSchema';
import { newEventSchema } from '@pickprompt/common/newEventSchema';
import { z } from 'zod';

export const pollEventSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  template: z.string(),
  rules: z.string(),
  model: z.string().optional(),
  page: z.string().optional(),
  replyTo: newEventSchema.shape.replyTo,
  rerunOf: newEventSchema.shape.rerunOf,
  position: newEventSchema.shape.position,
  element: newEventSchema.shape.element,
  picks: newEventSchema.shape.picks,
  logs: newEventSchema.shape.logs,
  attachments: z.array(savedAttachmentSchema).optional(),
});
