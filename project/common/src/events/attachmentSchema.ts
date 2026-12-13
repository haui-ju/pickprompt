import { z } from 'zod';

import { MAX_ATTACHMENT_BYTES } from './attachmentLimits';

const MAX_BASE64_LENGTH = Math.ceil((MAX_ATTACHMENT_BYTES * 4) / 3) + 4;

export const attachmentSchema = z.object({
  name: z.string().trim().min(1).max(200),
  mime: z.string().max(100).default('application/octet-stream'),
  data: z.string().max(MAX_BASE64_LENGTH),
  pick: z.number().int().positive().optional(),
});

export type AttachmentInput = z.infer<typeof attachmentSchema>;

export const savedAttachmentSchema = z.object({
  name: z.string(),
  kind: z.enum(['image', 'file']),
  path: z.string(),
  pick: z.number().int().positive().optional(),
});

export type SavedAttachment = z.infer<typeof savedAttachmentSchema>;
