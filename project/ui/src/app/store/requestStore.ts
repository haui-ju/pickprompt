import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import type { PickedElement } from '@pickprompt/common/pickedElement';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';
import type { RequestMode } from '@pickprompt/common/requestMode';
import { createStore } from 'zustand/vanilla';

import type { Rect } from '../../components/Highlight';
import { recoverInflight } from '../../connection/recoverInflight';
import { rectOf } from '../../pick/rectOf';
import { addActivity, type Live } from '../LiveActivity/addActivity';
import type { BusMessage } from './BusMessage';
import { pickStore } from './pickStore';
import { serverStore } from './serverStore';
import { session } from './session';
import { threadStore } from './threadStore';

interface Reply {
  status: ReplyStatus;
  message?: string;
  blocks?: AnswerBlock[];
}

interface RequestState {
  text: string;
  mode: RequestMode;
  sending: boolean;
  result?: { status: ReplyStatus | 'sent' | 'sending' | 'failed'; message: string };
  live?: Live;
  mark?: { status: ReplyStatus; rect: Rect };
  markTimer?: ReturnType<typeof setTimeout>;
  inflight: Map<string, { element: Element; mode: RequestMode }>;
  earlyReplies: Map<string, Reply>;
  send: () => void;
  followUp: (question: string) => void;
  receive: (message: BusMessage) => void;
}

const LOCATE_WAIT_MS = 500;
const REPLY_LABEL: Record<ReplyStatus, string> = { done: 'Hecho', answer: 'Respuesta', error: 'Error' };

const wait = (ms: number) => new Promise<undefined>(resolve => setTimeout(resolve, ms));

const showReply = (id: string, reply: Reply) => {
  const { inflight, earlyReplies, live, markTimer } = requestStore.getState();
  const request = inflight.get(id);
  if (!request) return void earlyReplies.set(id, reply);
  inflight.delete(id);
  const { status, message = '' } = reply;
  const inWindow = request.mode === 'ask' && status !== 'error';
  if (status !== 'done') threadStore.getState().showAnswer(id, reply);
  clearTimeout(markTimer);
  requestStore.setState({
    result: { status, message: inWindow ? 'Respuesta lista' : `${REPLY_LABEL[status]}: ${message}`.trim() },
    live: live && { ...live, endedAt: Date.now() },
    mark: { status, rect: rectOf(request.element) },
    markTimer: setTimeout(() => requestStore.setState({ mark: undefined }), session.markDurationMs),
  });
};

const submit = async (question: string, element: Element, described: PickedElement, mode: RequestMode) => {
  if (!question.trim() || requestStore.getState().sending) return;
  const { thread } = threadStore.getState();
  const { locating } = pickStore.getState();
  const replyTo = thread?.element === element ? thread.entries.at(-1)?.id : undefined;
  requestStore.setState({ sending: true, result: { status: 'sending', message: 'Enviando…' } });
  try {
    const source = locating && (await Promise.race([locating, wait(LOCATE_WAIT_MS)]));
    const sent = source ? { ...described, source } : described;
    const id = await session.connection.sendEvent(question, sent, { mode, replyTo });
    const { inflight, earlyReplies, text } = requestStore.getState();
    inflight.set(id, { element, mode });
    requestStore.setState({
      text: text === question ? '' : text,
      live: { startedAt: Date.now(), steps: [] },
      result: { status: 'sent', message: 'Enviado, esperando a Claude…' },
    });
    if (mode === 'ask') threadStore.getState().addQuestion({ id, question }, element, sent);
    const early = earlyReplies.get(id);
    if (!early) return;
    earlyReplies.delete(id);
    showReply(id, early);
  } catch {
    requestStore.setState({ result: { status: 'failed', message: 'No se pudo enviar al servidor' } });
  } finally {
    requestStore.setState({ sending: false });
  }
};

export const requestStore = createStore<RequestState>()((set, get) => ({
  text: '',
  mode: 'change',
  sending: false,
  inflight: new Map(),
  earlyReplies: new Map(),
  send: () => {
    const { picked, target } = pickStore.getState();
    if (picked && target) void submit(get().text, picked, target, get().mode);
  },
  followUp: question => {
    const { thread } = threadStore.getState();
    if (thread) void submit(question, thread.element, thread.target, 'ask');
  },
  receive: message => {
    if (message.type === 'agent') {
      return serverStore.setState({ agentConnected: message.connected, rejectedOrigin: undefined });
    }
    if (message.type === 'theme') return serverStore.getState().applyTheme(message.theme);
    if (message.type === 'rejected') return serverStore.setState({ rejectedOrigin: message.origin });
    if (message.type === 'reply') return showReply(message.id, message);
    if (message.type === 'activity') {
      if (get().inflight.has(message.id)) set({ live: addActivity(get().live, message) });
      return;
    }
    void recoverInflight(session.connection, [...get().inflight.keys()], reply => {
      if (reply.type === 'reply') showReply(reply.id, reply);
    });
  },
}));
