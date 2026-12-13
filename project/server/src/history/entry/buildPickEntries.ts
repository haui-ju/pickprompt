import type { PromptEvent } from '@pickprompt/common/promptEvent';

import type { HistoryPick } from './HistoryEntry';

export const buildPickEntries = ({ picks = [], pickResults = [] }: PromptEvent): HistoryPick[] =>
  picks.map((pick, index) => {
    const result = pickResults.find(item => item.index === index + 1);
    return { index: index + 1, ...pick, status: result?.status, message: result?.message };
  });
