import { z } from 'zod';

export const sourceLocationSchema = z.object({
  file: z.string().optional(),
  line: z.number().int().positive().optional(),
  component: z.string().optional(),
  precision: z.enum(['line', 'file', 'component']),
});

export type SourceLocation = z.infer<typeof sourceLocationSchema>;
