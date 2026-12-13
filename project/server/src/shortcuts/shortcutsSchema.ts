import { z } from 'zod';

import { shortcutSignature } from './shortcutSignature';

export const DEFAULT_PICK = 'Alt+P';

export const shortcutsSchema = z.object({
  pick: z
    .string()
    .refine(value => shortcutSignature(value) !== undefined, 'usa algo como Alt+P; Ctrl+C y ⌘C están reservados')
    .default(DEFAULT_PICK),
});

export type Shortcuts = z.infer<typeof shortcutsSchema>;
