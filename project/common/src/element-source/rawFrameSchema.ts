import { z } from 'zod';

const MAX_TEXT = 4096;

export const rawFrameSchema = z.object({
  component: z.string().max(200).optional(),
  location: z
    .object({
      file: z.string().max(MAX_TEXT),
      line: z.number().int().positive().optional(),
      column: z.number().int().nonnegative().optional(),
    })
    .optional(),
  stack: z.string().max(MAX_TEXT).optional(),
});

export type RawFrame = z.infer<typeof rawFrameSchema>;

export type Position = NonNullable<RawFrame['location']>;
