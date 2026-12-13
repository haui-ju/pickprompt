import { z } from 'zod';

import { REPLY_STATUSES } from './replyStatus';

export const replySchema = z.object({
  status: z.enum(REPLY_STATUSES),
  message: z.string().optional(),
});

export type ReplyBody = z.infer<typeof replySchema>;
