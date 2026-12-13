export const REQUEST_MODES = ['change', 'ask'] as const;

export type RequestMode = (typeof REQUEST_MODES)[number];
