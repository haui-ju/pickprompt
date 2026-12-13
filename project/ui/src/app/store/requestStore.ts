import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import type { PickedElement } from '@pickprompt/common/pickedElement';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';
import { ASK_TEMPLATE } from '@pickprompt/common/templateSummary';
import { createStore } from 'zustand/vanilla';

import { recoverInflight } from '../../connection/recoverInflight';
import { addActivity, type Live } from '../LiveActivity/addActivity';
import type { BusMessage } from './BusMessage';
import { pickStore } from './pickStore';
import { serverStore } from './serverStore';
import { session } from './session';
import { selectedTemplate, templateStore } from './templateStore';
import { threadStore } from './threadStore';

interface Reply {
  status: ReplyStatus;
  message?: string;
  blocks?: AnswerBlock[];
}

export interface SentRequest {
  id: string;
  element: Element;
  target: PickedElement;
  question: string;
  template?: string;
  interrupted?: boolean;
}

interface RequestState {
  text: string;
  sending: boolean;
  result?: { status: ReplyStatus | 'sent' | 'sending' | 'failed'; message: string; blocks?: AnswerBlock[] };
  live?: Live;
  liveId?: string;
  mark?: { status: ReplyStatus; element: Element };
  cardElement?: Element;
  markTimer?: ReturnType<typeof setTimeout>;
  requests: SentRequest[];
  queue: { active?: string; waiting: string[] };
  earlyReplies: Map<string, Reply>;
  send: () => void;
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
const REPLY_LABEL: Record<ReplyStatus, string> = { done: 'Hecho', answer: 'Respuesta', error: 'Error' };

const wait = (ms: number) => new Promise<undefined>(resolve => setTimeout(resolve, ms));

const findRequest = (id: string) => requestStore.getState().requests.find(request => request.id === id);

const dropRequest = (id: string) =>
  requestStore.setState(state => ({ requests: state.requests.filter(request => request.id !== id) }));

const startLive = (id: string) =>
  requestStore.setState({
    liveId: id,
    live: { startedAt: Date.now(), steps: [] },
    cardElement: findRequest(id)?.element,
  });

const endedLive = (id: string) => {
  const { live, liveId } = requestStore.getState();
  return live && liveId === id ? { ...live, endedAt: Date.now() } : live;
};

const openInThread = ({ id, question, template, element, target }: SentRequest) => {
  if (threadStore.getState().thread?.entries.some(entry => entry.id === id)) return;
  threadStore.getState().addQuestion({ id, question, template }, element, target);
};

const showReply = (id: string, reply: Reply) => {
  const { earlyReplies, markTimer } = requestStore.getState();
  const request = findRequest(id);
  if (!request) return void earlyReplies.set(id, reply);
  dropRequest(id);
  const { status, message = '' } = reply;
  const inWindow = status === 'answer';
  if (inWindow || (status === 'error' && request.template === ASK_TEMPLATE)) openInThread(request);
  threadStore.getState().showAnswer(id, reply);
  clearTimeout(markTimer);
  requestStore.setState({
    result: {
      status,
      message: inWindow ? 'Respuesta lista' : `${REPLY_LABEL[status]}: ${message}`.trim(),
      blocks: status === 'done' ? reply.blocks : undefined,
    },
    live: endedLive(id),
    mark: { status, element: request.element },
    cardElement: request.element,
    markTimer: setTimeout(() => requestStore.setState({ mark: undefined }), session.markDurationMs),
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
    cardElement: request.element,
  }));
};

const sendFailure = (error: unknown) => {
  if ((error as Error).message === ERROR_CODES.agentAbsent) return 'Sin agente conectado: no se envió';
  return 'No se pudo enviar al servidor';
};

const submit = async (question: string, element: Element, described: PickedElement, template?: string) => {
  if (!question.trim() || requestStore.getState().sending) return false;
  const { thread } = threadStore.getState();
  const { locating } = pickStore.getState();
  const previous = thread?.element === element ? thread.entries.at(-1) : undefined;
  const replyTo = previous?.id;
  requestStore.setState({ sending: true, result: { status: 'sending', message: 'Enviando…' } });
  try {
    const source = locating && (await Promise.race([locating, wait(LOCATE_WAIT_MS)]));
    const target = source ? { ...described, source } : described;
    const id = await session.connection.sendEvent(question, target, { template, replyTo });
    const { requests, queue, earlyReplies, text } = requestStore.getState();
    const alone = requests.every(request => request.interrupted);
    requestStore.setState({
      requests: [...requests, { id, element, target, question, template }],
      text: text === question ? '' : text,
      result: { status: 'sent', message: 'Enviado, esperando a Claude…' },
    });
    pickStore.setState({ composing: false });
    if (alone || queue.active === id) startLive(id);
    if (previous && previous.template === template) openInThread({ id, question, template, element, target });
    const early = earlyReplies.get(id);
    if (!early) return true;
    earlyReplies.delete(id);
    showReply(id, early);
    return true;
  } catch (error) {
    requestStore.setState({ result: { status: 'failed', message: sendFailure(error) } });
    return false;
  } finally {
    requestStore.setState({ sending: false });
  }
};

const receiveQueue = (active: string | undefined, waiting: string[]) => {
  requestStore.setState({ queue: { active, waiting } });
  if (active && findRequest(active) && requestStore.getState().liveId !== active) startLive(active);
};

export const requestStore = createStore<RequestState>()((set, get) => ({
  text: '',
  sending: false,
  requests: [],
  queue: { waiting: [] },
  earlyReplies: new Map(),
  send: () => {
    const { picked, target } = pickStore.getState();
    if (picked && target) void submit(get().text, picked, target, selectedTemplate(templateStore.getState())?.key);
  },
  followUp: async question => {
    const { thread } = threadStore.getState();
    if (!thread) return false;
    return submit(question, thread.element, thread.target, thread.entries.at(-1)?.template ?? ASK_TEMPLATE);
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
    void submit(request.question, request.element, request.target, request.template);
  },
  dismiss: () => set({ result: undefined, live: undefined, cardElement: undefined }),
  clearFinished: () => {
    if (!get().requests.length) get().dismiss();
  },
  receive: message => {
    if (message.type === 'agent') {
      return serverStore.setState({ agentConnected: message.connected, rejectedOrigin: undefined });
    }
    if (message.type === 'theme') return serverStore.getState().applyTheme(message.theme);
    if (message.type === 'shortcuts') return serverStore.setState({ through: message.through });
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
