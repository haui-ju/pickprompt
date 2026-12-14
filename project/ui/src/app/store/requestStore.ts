import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';
import type { LogEntry } from '@pickprompt/common/logLimits';
import type { PickedElement } from '@pickprompt/common/pickedElement';
import type { PickResult } from '@pickprompt/common/pickResult';
import { summarizePicks } from '@pickprompt/common/summarizePicks';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';
import type { InsertPosition } from '@pickprompt/common/insertPositions';
import { ASK_TEMPLATE, INSERT_TEMPLATE } from '@pickprompt/common/templateSummary';
import { createStore } from 'zustand/vanilla';

import { attachedLogs } from './logStore';
import { recoverInflight } from '../../connection/recoverInflight';
import type { Measurable } from '../../pick/rectOf';
import { addActivity, type Live } from '../LiveActivity/addActivity';
import type { BusMessage } from './BusMessage';
import type { ThreadEntry } from '../AnswerPanel/ThreadEntry';
import { draftStore, writtenDrafts, type Draft } from './draftStore';
import { pickStore } from './pickStore';
import { serverStore } from './serverStore';
import { session } from './session';
import { readStyles } from '../../pick/readStyles';
import { selectedTemplate, stylesFor, templateStore } from './templateStore';
import { threadStore } from './threadStore';

interface Reply {
  status: ReplyStatus;
  message?: string;
  blocks?: AnswerBlock[];
  pickResults?: PickResult[];
}

export interface NumberedMark {
  element: Element;
  label: string;
  state: 'insert' | 'done' | 'error';
}

export interface SentRequest {
  id: string;
  element: Element;
  box?: Measurable;
  target: PickedElement;
  question: string;
  template?: string;
  position?: InsertPosition;
  picks?: Draft[];
  message?: string;
  attachments?: AttachmentInput[];
  logs?: LogEntry[];
  interrupted?: boolean;
}

interface RequestState {
  text: string;
  attachments: AttachmentInput[];
  position?: InsertPosition;
  sending: boolean;
  result?: { status: ReplyStatus | 'sent' | 'sending' | 'failed'; message: string; blocks?: AnswerBlock[] };
  live?: Live;
  liveId?: string;
  mark?: { status: ReplyStatus; element: Measurable };
  pickMarks?: NumberedMark[];
  cardTarget?: Measurable;
  markTimer?: ReturnType<typeof setTimeout>;
  requests: SentRequest[];
  queue: { active?: string; waiting: string[] };
  earlyReplies: Map<string, Reply>;
  send: () => void;
  sendDrafts: () => void;
  followUp: (question: string) => Promise<boolean>;
  cancel: (id: string) => Promise<void>;
  giveUp: (id: string) => Promise<void>;
  retry: (id: string) => void;
  dismiss: () => void;
  clearFinished: () => void;
  receive: (message: BusMessage) => void;
}

const LOCATE_WAIT_MS = 500;
const INTERRUPTED = 'Pedido interrumpido';
const REPLY_LABEL: Record<ReplyStatus, string> = {
  done: 'Hecho',
  answer: 'Respuesta',
  question: 'Pregunta',
  error: 'Error',
  partial: 'Parcial',
};

const WINDOW_MESSAGE: Partial<Record<ReplyStatus, string>> = { answer: 'Respuesta lista', question: 'Claude pregunta' };

const wait = (ms: number) => new Promise<undefined>(resolve => setTimeout(resolve, ms));

const markOf = (request?: SentRequest) => request?.box ?? request?.element;

const findRequest = (id: string) => requestStore.getState().requests.find(request => request.id === id);

const dropRequest = (id: string) =>
  requestStore.setState(state => ({ requests: state.requests.filter(request => request.id !== id) }));

const startLive = (id: string) =>
  requestStore.setState({
    liveId: id,
    live: { startedAt: Date.now(), steps: [] },
    cardTarget: markOf(findRequest(id)),
  });

const endedLive = (id: string) => {
  const { live, liveId } = requestStore.getState();
  return live && liveId === id ? { ...live, waiting: undefined, endedAt: Date.now() } : live;
};

const openInThread = ({ id, question, template, element, box, target }: SentRequest) => {
  if (threadStore.getState().thread?.entries.some(entry => entry.id === id)) return;
  threadStore.getState().addQuestion({ id, question, template }, element, target, box);
};

const marksOf = (request: SentRequest, results: PickResult[] = []): NumberedMark[] | undefined => {
  if (!request.picks || !results.length) return undefined;
  return request.picks.map((draft, index) => ({
    element: draft.element,
    label: String(index + 1),
    state: results.find(result => result.index === index + 1)?.status === 'error' ? 'error' : 'done',
  }));
};

const showReply = (id: string, reply: Reply) => {
  const { earlyReplies, markTimer } = requestStore.getState();
  const request = findRequest(id);
  if (!request) return void earlyReplies.set(id, reply);
  dropRequest(id);
  const { status, message = '' } = reply;
  const pickMarks = marksOf(request, reply.pickResults);
  const inWindow = status === 'answer' || status === 'question';
  if (inWindow || (status === 'error' && request.template === ASK_TEMPLATE)) openInThread(request);
  threadStore.getState().showAnswer(id, reply);
  clearTimeout(markTimer);
  requestStore.setState({
    result: {
      status,
      message: WINDOW_MESSAGE[status] ?? `${REPLY_LABEL[status]}: ${message}`.trim(),
      blocks: status === 'done' ? reply.blocks : undefined,
    },
    live: endedLive(id),
    mark: pickMarks ? undefined : { status, element: markOf(request)! },
    pickMarks,
    cardTarget: markOf(request),
    markTimer: setTimeout(
      () => requestStore.setState({ mark: undefined, pickMarks: undefined }),
      session.markDurationMs,
    ),
  });
};

const showInterrupted = (id: string) => {
  const request = findRequest(id);
  if (!request || request.interrupted) return;
  if (request.template === ASK_TEMPLATE) openInThread(request);
  threadStore.getState().showAnswer(id, { status: 'error', message: INTERRUPTED });
  requestStore.setState(state => ({
    requests: state.requests.map(item => (item.id === id ? { ...item, interrupted: true } : item)),
    live: endedLive(id),
    result: { status: 'failed', message: INTERRUPTED },
    cardTarget: markOf(request),
  }));
};

const sendFailure = (error: unknown) => {
  if ((error as Error).message === ERROR_CODES.agentAbsent) return 'Sin agente conectado: no se envió';
  return 'No se pudo enviar al servidor';
};

interface Submission {
  attachments?: AttachmentInput[];
  logs?: LogEntry[];
  template?: string;
  position?: InsertPosition;
  retryOf?: string;
  box?: Measurable;
}

const completeTarget = (
  described: PickedElement,
  element: Element,
  template?: string,
  source?: PickedElement['source'],
) => {
  const styles = readStyles(element, stylesFor(template));
  return { ...described, ...(source && { source }), ...(styles && { styles }) };
};

const track = (sent: SentRequest, previous?: ThreadEntry) => {
  const { requests, queue, earlyReplies, text } = requestStore.getState();
  const alone = requests.every(request => request.interrupted);
  requestStore.setState({
    requests: [...requests, sent],
    text: text === sent.question || sent.picks ? '' : text,
    attachments: [],
    position: undefined,
    result: { status: 'sent', message: 'Enviado, esperando a Claude…' },
  });
  pickStore.setState({ composing: false });
  if (alone || queue.active === sent.id) startLive(sent.id);
  if (previous && previous.template === sent.template) openInThread(sent);
  const early = earlyReplies.get(sent.id);
  if (!early) return;
  earlyReplies.delete(sent.id);
  showReply(sent.id, early);
};

const submit = async (
  question: string,
  element: Element,
  described: PickedElement,
  { template, position, retryOf, attachments, logs, box }: Submission,
) => {
  if (!question.trim() || requestStore.getState().sending) return false;
  const { thread } = threadStore.getState();
  const { locating } = pickStore.getState();
  const previous = thread?.element === element && thread.box === box ? thread.entries.at(-1) : undefined;
  const replyTo = previous?.id;
  requestStore.setState({ sending: true, result: { status: 'sending', message: 'Enviando…' } });
  try {
    const source = locating && (await Promise.race([locating, wait(LOCATE_WAIT_MS)]));
    const target = completeTarget(described, element, template, source);
    const id = await session.connection.sendEvent(question, target, {
      template,
      replyTo,
      position,
      retryOf,
      attachments,
      logs,
    });
    track({ id, element, box, target, question, template, position, attachments, logs }, previous);
    return true;
  } catch (error) {
    requestStore.setState({ result: { status: 'failed', message: sendFailure(error) } });
    return false;
  } finally {
    requestStore.setState({ sending: false });
  }
};

const finishSend = () => {
  pickStore.getState().cancel();
  draftStore.setState({ drafts: [], editing: undefined, listOpen: false, message: '' });
  templateStore.setState({ chosen: undefined });
};

const submitPicks = async (picks: Draft[], message?: string, retryOf?: string, finish = true) => {
  if (!picks.length || requestStore.getState().sending) return false;
  requestStore.setState({ sending: true, result: { status: 'sending', message: 'Enviando…' } });
  try {
    const targets = await Promise.all(
      picks.map(async ({ element, target, template, locating }) => {
        const source = locating && (await Promise.race([locating, wait(LOCATE_WAIT_MS)]));
        return completeTarget(target, element, template, source);
      }),
    );
    const body = picks.map(({ text, template, position }, index) => ({
      prompt: message ? undefined : text,
      template,
      position,
      element: targets[index],
    }));
    const [first] = body;
    const multi = body.length > 1;
    const attachments = picks.flatMap((draft, index) =>
      draft.attachments.map(attachment => (multi ? { ...attachment, pick: index + 1 } : attachment)),
    );
    const question = message ?? summarizePicks(body);
    const id = multi
      ? await session.connection.sendPicks(body, question, retryOf, attachments)
      : await session.connection.sendEvent(message ?? first.prompt ?? '', first.element, {
          template: first.template,
          position: first.position,
          retryOf,
          attachments,
        });
    if (finish) finishSend();
    track({
      id,
      element: picks[0].element,
      target: targets[0],
      question,
      picks: multi ? picks : undefined,
      message,
      attachments,
    });
    return true;
  } catch (error) {
    requestStore.setState({ result: { status: 'failed', message: sendFailure(error) } });
    return false;
  } finally {
    requestStore.setState({ sending: false });
  }
};

const submitQueue = async (drafts: Draft[]) => {
  for (const [index, draft] of drafts.entries()) {
    if (await submitPicks([draft], undefined, undefined, false)) continue;
    if (index) {
      requestStore.setState(({ result }) => ({
        result: result && { ...result, message: `${result.message} (se enviaron ${index} de ${drafts.length})` },
      }));
    }
    return;
  }
  finishSend();
};

const receiveQueue = (active: string | undefined, waiting: string[]) => {
  requestStore.setState({ queue: { active, waiting } });
  if (active && findRequest(active) && requestStore.getState().liveId !== active) startLive(active);
};

export const requestStore = createStore<RequestState>()((set, get) => ({
  text: '',
  attachments: [],
  sending: false,
  requests: [],
  queue: { waiting: [] },
  earlyReplies: new Map(),
  send: () => {
    const { picked, target, box } = pickStore.getState();
    if (!picked || !target) return;
    const template = selectedTemplate(templateStore.getState())?.key;
    const position = template === INSERT_TEMPLATE ? get().position : undefined;
    void submit(get().text, picked, target, {
      template,
      position,
      attachments: get().attachments,
      logs: attachedLogs(),
      box,
    });
  },
  sendDrafts: () => {
    const { mode, message, queued } = draftStore.getState();
    const drafts = writtenDrafts();
    if (mode === 'each' && queued) return void submitQueue(drafts);
    void submitPicks(drafts, mode === 'single' ? message : undefined);
  },
  followUp: async question => {
    const { thread } = threadStore.getState();
    if (!thread) return false;
    return submit(question, thread.element, thread.target, {
      template: thread.entries.at(-1)?.template ?? ASK_TEMPLATE,
      box: thread.box,
    });
  },
  cancel: async id => {
    if (!(await session.connection.remove(id).catch(() => false))) return;
    dropRequest(id);
    threadStore.getState().removeEntry(id);
  },
  giveUp: async id => {
    await session.connection.giveUp(id).catch(() => false);
  },
  retry: id => {
    const request = findRequest(id);
    if (!request) return;
    dropRequest(id);
    if (request.picks) return void submitPicks(request.picks, request.message, id);
    void submit(request.question, request.element, request.target, {
      template: request.template,
      position: request.position,
      attachments: request.attachments,
      logs: request.logs,
      box: request.box,
      retryOf: id,
    });
  },
  dismiss: () => set({ result: undefined, live: undefined, cardTarget: undefined }),
  clearFinished: () => {
    if (!get().requests.length) get().dismiss();
  },
  receive: message => {
    if (message.type === 'agent') {
      return serverStore.setState({ agentConnected: message.connected, rejectedOrigin: undefined });
    }
    if (message.type === 'theme') return serverStore.getState().applyTheme(message.theme);
    if (message.type === 'shortcuts') return serverStore.getState().applyShortcuts(message.shortcuts);
    if (message.type === 'rejected') return serverStore.setState({ rejectedOrigin: message.origin });
    if (message.type === 'server') {
      if (message.up) void templateStore.getState().load();
      return serverStore.setState({ down: !message.up });
    }
    if (message.type === 'queue') return receiveQueue(message.active, message.waiting);
    if (message.type === 'reply') return showReply(message.id, message);
    if (message.type === 'interrupted') return showInterrupted(message.id);
    if (message.type === 'activity') {
      if (get().liveId === message.id) set({ live: addActivity(get().live, message) });
      return;
    }
    const ids = get().requests.map(request => request.id);
    void recoverInflight(session.connection, ids, recovered => {
      if (recovered.type === 'reply') showReply(recovered.id, recovered);
      if (recovered.type === 'interrupted') showInterrupted(recovered.id);
    });
  },
}));
