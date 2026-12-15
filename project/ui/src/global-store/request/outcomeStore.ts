import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';
import { createStore } from 'zustand/vanilla';

import type { Measurable } from '../../lib/geometry';
import type { Live } from './addActivity';
import type { NumberedMark } from './NumberedMark';

interface OutcomeState {
  result?: { status: ReplyStatus | 'sent' | 'sending' | 'failed'; message: string; blocks?: AnswerBlock[] };
  live?: Live;
  liveId?: string;
  mark?: { status: ReplyStatus; element: Measurable };
  pickMarks?: NumberedMark[];
  cardTarget?: Measurable;
  markTimer?: ReturnType<typeof setTimeout>;
}

export const outcomeStore = createStore<OutcomeState>()(() => ({}));
