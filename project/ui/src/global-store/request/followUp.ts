import { ASK_TEMPLATE } from '@pickprompt/common/templateSummary';

import { threadStore } from '../thread/threadStore';
import { submitRequest } from './submitRequest';

export const followUp = async (question: string, template?: string) => {
  const { thread } = threadStore.getState();
  if (!thread) return false;
  return submitRequest(question, thread.element, thread.target, {
    template: template ?? thread.entries.at(-1)?.template ?? ASK_TEMPLATE,
    box: thread.box,
  });
};
