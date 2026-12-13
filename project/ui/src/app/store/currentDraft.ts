import { INSERT_TEMPLATE } from '@pickprompt/common/templateSummary';

import type { Draft } from './draftStore';
import { pickStore } from './pickStore';
import { requestStore } from './requestStore';
import { selectedTemplate, templateStore } from './templateStore';

export const currentDraft = (): Draft | undefined => {
  const { picked, target, locating } = pickStore.getState();
  const { text, position, attachments } = requestStore.getState();
  if (!picked || !target || !text.trim()) return undefined;
  const template = selectedTemplate(templateStore.getState())?.key;
  return {
    element: picked,
    target,
    text,
    template,
    position: template === INSERT_TEMPLATE ? position : undefined,
    attachments,
    locating,
  };
};
