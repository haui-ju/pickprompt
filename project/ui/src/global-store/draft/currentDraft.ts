import { INSERT_TEMPLATE } from '@pickprompt/common/templateSummary';

import type { Draft } from './draftStore';
import { pickStore } from '../pick/pickStore';
import { selectedTemplate } from '../template/selectedTemplate';
import { templateStore } from '../template/templateStore';
import { composerStore } from '../composer/composerStore';

export const currentDraft = (): Draft | undefined => {
  const { picked, target, locating } = pickStore.getState();
  const { text, position, attachments } = composerStore.getState();
  if (!picked || !target) return undefined;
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
