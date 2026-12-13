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
  position: newEventSchema.shape.position,
  element: newEventSchema.shape.element,
});
