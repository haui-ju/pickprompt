import { z } from 'zod';

import { MAX_AREA_ELEMENTS, MAX_SELECTED_TEXT } from './selectionLimits';

/** What the user pointed at inside the element: a fragment of its text, or a drawn area and the elements it crosses. */
export const selectionSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('text'), text: z.string().min(1).max(MAX_SELECTED_TEXT) }),
  z.object({
    kind: z.literal('area'),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    elements: z.array(z.string().min(1)).max(MAX_AREA_ELEMENTS),
  }),
]);

export type Selection = z.infer<typeof selectionSchema>;
