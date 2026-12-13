import { newEventSchema } from '@pickprompt/common/newEventSchema';
import { z } from 'zod';

export const pollEventSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  element: newEventSchema.shape.element,
});
