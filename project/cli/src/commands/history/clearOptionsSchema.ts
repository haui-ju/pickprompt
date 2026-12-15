import { z } from 'zod';

export const clearOptionsSchema = z.object({
  olderThan: z.coerce.number().int().positive().optional(),
  all: z.boolean().default(false),
  dryRun: z.boolean().default(false),
});
