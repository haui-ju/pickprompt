import type { PickResult } from '@pickprompt/common/pickResult';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';

import type { NumberedMark } from './NumberedMark';
import type { SentRequest } from './SentRequest';

export const marksOf = (request: SentRequest, status: ReplyStatus, results: PickResult[] = []) =>
  request.picks?.map((draft, index): NumberedMark => {
    const own = results.length ? results.find(result => result.index === index + 1)?.status : status;
    return { element: draft.element, label: String(index + 1), state: own === 'error' ? 'error' : 'done' };
  });
