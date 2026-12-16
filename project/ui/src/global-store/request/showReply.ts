import type { ReplyStatus } from '@pickprompt/common/replyStatus';

import { session } from '../session/session';
import { threadStore } from '../thread/threadStore';
import { dropRequest } from './dropRequest';
import { endedLive } from './endedLive';
import { findRequest } from './findRequest';
import { markOf } from './markOf';
import { marksOf } from './marksOf';
import { openInThread } from './openInThread';
import { outcomeStore } from './outcomeStore';
import type { Reply } from './Reply';
import { requestStore } from './requestStore';

const REPLY_LABEL: Record<ReplyStatus, string> = {
  done: 'Hecho',
  answer: 'Respuesta',
  question: 'Pregunta',
  error: 'Error',
  partial: 'Parcial',
};

const WINDOW_MESSAGE: Partial<Record<ReplyStatus, string>> = { answer: 'Respuesta lista', question: 'Claude pregunta' };

export const showReply = (id: string, reply: Reply) => {
  const request = findRequest(id);
  if (!request) return void requestStore.getState().earlyReplies.set(id, reply);
  const outcome = outcomeStore.getState();
  dropRequest(id);
  const { status, message = '' } = reply;
  const pickMarks = marksOf(request, status, reply.pickResults);
  if (!request.queued) openInThread(request);
  threadStore.getState().showAnswer(id, reply);
  clearTimeout(outcome.markTimer);
  outcomeStore.setState({
    result: {
      status,
      message: WINDOW_MESSAGE[status] ?? `${REPLY_LABEL[status]}: ${message}`.trim(),
      blocks: status === 'done' ? reply.blocks : undefined,
    },
    live: endedLive(outcome, id, Date.now()),
    mark: pickMarks ? undefined : { status, element: markOf(request)! },
    pickMarks,
    cardTarget: markOf(request),
    markTimer: setTimeout(
      () => outcomeStore.setState({ mark: undefined, pickMarks: undefined }),
      session.markDurationMs,
    ),
  });
};
