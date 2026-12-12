import { z } from 'zod';

export const newEventSchema = z.object({
  prompt: z.string().trim().min(1),
  element: z.object({ tag: z.string(), selector: z.string().optional() }).optional(),
});

export type NewEvent = z.infer<typeof newEventSchema>;
