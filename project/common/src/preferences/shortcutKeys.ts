import type { Shortcut } from './shortcut';

export const SHORTCUT_KEYS = ['pick', 'through', 'area', 'pause', 'markdown'] as const;

export type ShortcutKey = (typeof SHORTCUT_KEYS)[number];

export type ShortcutsView = Record<ShortcutKey, Shortcut>;
