import { INSERT_TEMPLATE } from '@pickprompt/common/templateSummary';

import { composerStore } from '../composer/composerStore';
import { attachedLogs } from '../logs/attachedLogs';
import { pickStore } from '../pick/pickStore';
import { selectedTemplate } from '../template/selectedTemplate';
import { templateStore } from '../template/templateStore';
import { submitRequest } from './submitRequest';

export const sendRequest = () => {
  const { picked, target, box } = pickStore.getState();
  if (!picked || !target) return;
  const { text, position, attachments } = composerStore.getState();
  const template = selectedTemplate(templateStore.getState())?.key;
  void submitRequest(text, picked, target, {
    template,
    position: template === INSERT_TEMPLATE ? position : undefined,
    attachments,
    logs: attachedLogs(),
    box,
  });
};
