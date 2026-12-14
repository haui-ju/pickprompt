export const LOOKS = ['default', 'rupert'] as const;

export type Look = (typeof LOOKS)[number];
