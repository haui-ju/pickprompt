import type { Draft } from '../draft/draftStore';
import { session } from '../session/session';
import { buildPickBody } from './buildPickBody';
import { completeTarget } from './completeTarget';
import { finishSend } from './finishSend';
import { requestStore } from './requestStore';
import { runSending } from './runSending';
import { trackRequest } from './trackRequest';
import { waitForSource } from './waitForSource';

export const submitPicks = async (picks: Draft[], message?: string, retryOf?: string, queued?: boolean) => {
  if (!picks.length || requestStore.getState().sending) return false;
  return runSending(picks[0].element, async () => {
    const targets = await Promise.all(
      picks.map(async ({ element, target, template, locating }) =>
        completeTarget(target, element, template, locating && (await waitForSource(locating))),
      ),
    );
    const { body, multi, attachments, question } = buildPickBody(picks, targets, message);
    const [first] = body;
    const id = multi
      ? await session.connection.sendPicks(body, question, retryOf, attachments)
      : await session.connection.sendEvent(message ?? first.prompt ?? '', first.element, {
          template: first.template,
          position: first.position,
          retryOf,
          attachments,
        });
    if (!queued) finishSend();
    trackRequest({
      id,
      element: picks[0].element,
      target: targets[0],
      question,
      picks: multi ? picks : undefined,
      message,
      attachments,
      queued,
    });
  });
};
