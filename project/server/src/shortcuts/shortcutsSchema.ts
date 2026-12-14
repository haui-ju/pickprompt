import { z } from 'zod';

import { shortcutSignature } from './shortcutSignature';

export const DEFAULT_SHORTCUTS = {
  pick: 'Alt+P',
  through: 'Tab',
  area: 'Alt+S',
  pause: 'Alt+A',
  markdown: 'Alt+M',
};

export const DEFAULT_PICK = DEFAULT_SHORTCUTS.pick;

const shortcut = z
  .string()
  .refine(value => shortcutSignature(value) !== undefined, 'usa algo como Alt+P; Ctrl+C y ⌘C están reservados');

export const shortcutsChangesSchema = z
  .object({ pick: shortcut, through: shortcut, area: shortcut, pause: shortcut, markdown: shortcut })
  .partial()
  .strict();

const shortcutsShape = {
  pick: shortcut.default(DEFAULT_SHORTCUTS.pick),
  through: shortcut.default(DEFAULT_SHORTCUTS.through),
  area: shortcut.default(DEFAULT_SHORTCUTS.area),
  pause: shortcut.default(DEFAULT_SHORTCUTS.pause),
  markdown: shortcut.default(DEFAULT_SHORTCUTS.markdown),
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
