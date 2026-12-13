import { z } from 'zod';

import { shortcutSignature } from './shortcutSignature';

export const DEFAULT_PICK = 'Alt+P';

const shortcut = (fallback: string) =>
  z
    .string()
    .refine(value => shortcutSignature(value) !== undefined, 'usa algo como Alt+P; Ctrl+C y ⌘C están reservados')
    .default(fallback);

export const shortcutsSchema = z.object({
  pick: shortcut(DEFAULT_PICK),
  through: shortcut('Tab'),
});

export type Shortcuts = z.infer<typeof shortcutsSchema>;
