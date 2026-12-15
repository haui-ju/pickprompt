import { z } from 'zod';

import { DEFAULT_SHORTCUTS } from './defaultShortcuts';
import { shortcutField } from './shortcutField';
import { shortcutSignature } from './shortcutSignature';

const shortcutsShape = {
  pick: shortcutField.default(DEFAULT_SHORTCUTS.pick),
  through: shortcutField.default(DEFAULT_SHORTCUTS.through),
  area: shortcutField.default(DEFAULT_SHORTCUTS.area),
  pause: shortcutField.default(DEFAULT_SHORTCUTS.pause),
  markdown: shortcutField.default(DEFAULT_SHORTCUTS.markdown),
};

const signaturesOf = (shortcuts: Record<string, string>) =>
  Object.values(shortcuts).map(value => shortcutSignature(value));

export const shortcutsSchema = z
  .object(shortcutsShape)
  .refine(
    shortcuts => new Set(signaturesOf(shortcuts)).size === Object.keys(shortcuts).length,
    'dos acciones no pueden usar el mismo atajo',
  );

export type Shortcuts = z.infer<typeof shortcutsSchema>;
