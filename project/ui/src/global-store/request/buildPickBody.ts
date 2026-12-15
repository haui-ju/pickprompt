import type { PickedElement } from '@pickprompt/common/pickedElement';
import { summarizePicks } from '@pickprompt/common/summarizePicks';

import type { Draft } from '../draft/draftStore';

export const buildPickBody = (picks: Draft[], targets: PickedElement[], message?: string) => {
  const body = picks.map(({ text, template, position }, index) => ({
    prompt: message ? undefined : text,
    template,
    position,
    element: targets[index],
  }));
  const multi = body.length > 1;
  const attachments = picks.flatMap((draft, index) =>
    draft.attachments.map(attachment => (multi ? { ...attachment, pick: index + 1 } : attachment)),
  );
  return { body, multi, attachments, question: message ?? summarizePicks(body) };
};
