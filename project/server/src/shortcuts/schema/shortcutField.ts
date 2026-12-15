import { z } from 'zod';

import { shortcutSignature } from './shortcutSignature';

export const shortcutField = z
  .string()
  .refine(value => shortcutSignature(value) !== undefined, 'usa algo como Alt+P; Ctrl+C y ⌘C están reservados');
