import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import type { PickResult } from '@pickprompt/common/pickResult';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';

export interface Reply {
  status: ReplyStatus;
  message?: string;
  blocks?: AnswerBlock[];
  pickResults?: PickResult[];
}
