import type { PickResult } from '@pickprompt/common/pickResult';

import type { NumberedMark } from './NumberedMark';
import type { SentRequest } from './SentRequest';

export const marksOf = (request: SentRequest, results: PickResult[] = []): NumberedMark[] | undefined => {
  if (!request.picks || !results.length) return undefined;
  return request.picks.map((draft, index) => ({
    element: draft.element,
    label: String(index + 1),
    state: results.find(result => result.index === index + 1)?.status === 'error' ? 'error' : 'done',
  }));
};
