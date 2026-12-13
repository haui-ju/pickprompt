export const REPLY_STATUSES = ['done', 'error', 'answer', 'question'] as const;

export type ReplyStatus = (typeof REPLY_STATUSES)[number];
