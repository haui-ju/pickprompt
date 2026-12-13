export const REPLY_STATUSES = ['done', 'error', 'answer', 'question', 'partial'] as const;

export type ReplyStatus = (typeof REPLY_STATUSES)[number];
