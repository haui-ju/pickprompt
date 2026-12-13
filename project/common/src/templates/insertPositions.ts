export const INSERT_POSITIONS = ['top', 'bottom', 'left', 'right', 'center'] as const;

export type InsertPosition = (typeof INSERT_POSITIONS)[number];
