export const PICK_STATUSES = ['done', 'error', 'answer'] as const;

export type PickStatus = (typeof PICK_STATUSES)[number];

export interface PickResult {
  index: number;
  status: PickStatus;
  message?: string;
}
