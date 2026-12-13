import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';

export interface ThreadEntry {
  id: string;
  question: string;
  status?: ReplyStatus;
  message?: string;
  blocks?: AnswerBlock[];
}
