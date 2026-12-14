import { z } from 'zod';

import { LOG_LEVELS, MAX_LOG_LENGTH, MAX_LOGS } from './logLimits';

export const logSchema = z
  .array(z.object({ level: z.enum(LOG_LEVELS), text: z.string().max(MAX_LOG_LENGTH) }))
  .max(MAX_LOGS);
