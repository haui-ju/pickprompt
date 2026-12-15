import { z } from 'zod';

export const savedAttachmentSchema = z.object({
  name: z.string(),
  kind: z.enum(['image', 'file']),
  path: z.string(),
  pick: z.number().int().positive().optional(),
});

export type SavedAttachment = z.infer<typeof savedAttachmentSchema>;
