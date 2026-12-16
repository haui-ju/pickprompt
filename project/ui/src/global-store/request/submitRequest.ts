import type { PickedElement } from '@pickprompt/common/pickedElement';

import { pickStore } from '../pick/pickStore';
import { session } from '../session/session';
import { threadStore } from '../thread/threadStore';
import { completeTarget } from './completeTarget';
import { requestStore } from './requestStore';
import { runSending } from './runSending';
import type { Submission } from './Submission';
import { trackRequest } from './trackRequest';
import { waitForSource } from './waitForSource';

export const submitRequest = async (
  question: string,
  element: Element,
  described: PickedElement,
  { template, position, retryOf, attachments, logs, box, queued }: Submission,
) => {
  if (!question.trim() || requestStore.getState().sending) return false;
  const { thread } = threadStore.getState();
  const { locating } = pickStore.getState();
  const previous = thread?.element === element && thread.box === box ? thread.entries.at(-1) : undefined;
  return runSending(box ?? element, async () => {
    const target = completeTarget(described, element, template, locating && (await waitForSource(locating)));
    const id = await session.connection.sendEvent(question, target, {
      template,
      replyTo: previous?.id,
      position,
      retryOf,
      attachments,
      logs,
    });
    trackRequest({ id, element, box, target, question, template, position, attachments, logs, queued }, previous);
  });
};
