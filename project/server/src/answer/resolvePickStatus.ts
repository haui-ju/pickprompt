import type { PickResult } from '@pickprompt/common/pickResult';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';

/** Overall state of a multi-pick reply: `partial` when some picks worked and others failed. */
export const resolvePickStatus = (status: ReplyStatus, results: PickResult[]): ReplyStatus => {
  if (!results.length || status === 'question') return status;
  const failed = results.filter(result => result.status === 'error').length;
  if (!failed) return 'done';
  return failed === results.length ? 'error' : 'partial';
};
