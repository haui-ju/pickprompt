import { z } from 'zod';

export const activitySchema = z.object({
  kind: z.enum(['tool', 'text']),
  text: z.string().max(8000),
  messageId: z.string().optional(),
  index: z.number().int().optional(),
});

export type Activity = z.infer<typeof activitySchema>;
