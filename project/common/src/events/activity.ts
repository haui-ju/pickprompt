import { z } from 'zod';

export const activitySchema = z.object({ text: z.string().max(500), waiting: z.boolean().optional() });

export type Activity = z.infer<typeof activitySchema>;
