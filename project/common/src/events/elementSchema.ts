import { z } from 'zod';

import { sourceLocationSchema } from '../element-source/sourceLocationSchema';
import { selectionSchema } from './selectionSchema';

export const elementSchema = z.object({
  tag: z.string(),
  selector: z.string().optional(),
  text: z.string().max(200).optional(),
  classes: z.array(z.string()).max(20).optional(),
  source: sourceLocationSchema.optional(),
  selection: selectionSchema.optional(),
  styles: z.record(z.string(), z.string().max(200)).optional(),
});
