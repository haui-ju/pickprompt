export const REPLY_STATUSES = ['done', 'error', 'answer'] as const;

export type ReplyStatus = (typeof REPLY_STATUSES)[number];
