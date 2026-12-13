import { z } from 'zod';

import { INSERT_POSITIONS } from '../templates/insertPositions';
import { elementSchema } from './elementSchema';

export const MIN_PICKS = 2;
export const MAX_PICKS = 12;

export const pickSchema = z.object({
  prompt: z.string().trim().min(1).optional(),
  template: z.string().optional(),
  position: z.enum(INSERT_POSITIONS).optional(),
  element: elementSchema,
});

export type PickRequest = z.infer<typeof pickSchema>;
