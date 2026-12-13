import { HISTORY_STATES } from '@pickprompt/server/historyEntry';
import { z } from 'zod';

const DEFAULT_LIMIT = 20;

export const searchOptionsSchema = z.object({
  status: z.enum(HISTORY_STATES).optional(),
  text: z.coerce.string().optional(),
  since: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'usa AAAA-MM-DD')
    .optional(),
  limit: z.coerce.number().int().positive().default(DEFAULT_LIMIT),
});

export const clearOptionsSchema = z.object({
  olderThan: z.coerce.number().int().positive().optional(),
  all: z.boolean().default(false),
  dryRun: z.boolean().default(false),
});
