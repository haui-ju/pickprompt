import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import type { PickedElement } from '@pickprompt/common/pickedElement';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';
import type { RequestMode } from '@pickprompt/common/requestMode';
import type { ServerMessage } from '@pickprompt/common/serverMessage';
import { useEffect, useRef, useState } from 'preact/hooks';

import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { Highlight, type Rect } from '../components/Highlight';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { Notice } from '../components/Notice';
import { Panel } from '../components/Panel';
import { SegmentedControl } from '../components/SegmentedControl';
import { Tooltip } from '../components/Tooltip';
import type { Connection } from '../connection/Connection';
import { recoverInflight } from '../connection/recoverInflight';
import { collectFrames } from '../element-source/collectFrames';
import { describeElement } from '../pick/describeElement';
import { formatTarget } from '../pick/formatTarget';
import { startPick } from '../pick/startPick';
import { AnswerPanel, type ThreadEntry } from './AnswerPanel';
import { addActivity, type Live } from './LiveActivity/addActivity';
import { LiveActivity } from './LiveActivity';

export type BusMessage = ServerMessage | { type: 'reconnected' };

export interface AppProps {
  host: Element;
  connection: Pick<Connection, 'sendEvent' | 'getEvent' | 'locate' | 'open'>;
  subscribe: (handler: (message: BusMessage) => void) => () => void;
  markDurationMs?: number;
}

interface Mark {
  status: ReplyStatus;
  rect: Rect;
}

interface Reply {
  status: ReplyStatus;
  message?: string;
  blocks?: AnswerBlock[];
}

interface Thread {
  element: Element;
  target: PickedElement;
  rect: Rect;
  open: boolean;
  entries: ThreadEntry[];
}

interface Result {
  status: ReplyStatus | 'sent' | 'sending' | 'failed';
  message: string;
}

const MODES: { value: RequestMode; label: string }[] = [
  { value: 'change', label: 'Normal' },
  { value: 'ask', label: 'Preguntar' },
];

const PLACEHOLDER: Record<RequestMode, string> = { change: '¿Qué quieres cambiar?', ask: '¿Qué quieres saber?' };

const MARK_STATE = { done: 'done', answer: 'done', error: 'error' } as const;

const LOCATE_WAIT_MS = 500;

const wait = (ms: number) => new Promise<undefined>(resolve => setTimeout(resolve, ms));

const REPLY_LABEL: Record<ReplyStatus, string> = { done: 'Hecho', answer: 'Respuesta', error: 'Error' };

const rectOf = (element: Element) => {
  const { top, left, width, height } = element.getBoundingClientRect();
  return { top, left, width, height };
};

export const App = ({ host, connection, subscribe, markDurationMs = 3000 }: AppProps) => {
  const [agentConnected, setAgentConnected] = useState<boolean>();
  const [picking, setPicking] = useState(false);
  const [target, setTarget] = useState<PickedElement>();
  const [text, setText] = useState('');
  const [result, setResult] = useState<Result>();
  const [mark, setMark] = useState<Mark>();
  const [live, setLive] = useState<Live>();
  const [mode, setMode] = useState<RequestMode>('change');
  const [thread, setThread] = useState<Thread>();
  const asked = useRef(new Set<string>());
  const inflight = useRef(new Map<string, Element>());
  const earlyReplies = useRef(new Map<string, Reply>());
  const picked = useRef<Element | undefined>(undefined);
  const stopPick = useRef<(() => void) | undefined>(undefined);
  const locating = useRef<Promise<PickedElement['source']> | undefined>(undefined);
  const sending = useRef(false);

  const locate = (element: Element) => {
    const frames = collectFrames(element);
    if (!frames.length) return undefined;
    return connection.locate(frames).catch(() => undefined);
  };

  const select = (element: Element) => {
    picked.current = element;
    const described = describeElement(element);
    setTarget(described);
    setPicking(false);
    locating.current = locate(element);
    void locating.current?.then(source => {
      if (source && picked.current === element) setTarget({ ...described, source });
    });
  };

  const showAnswer = (id: string, reply: Reply) =>
    setThread(current => {
      if (!current?.entries.some(entry => entry.id === id)) return current;
      const entries = current.entries.map(entry => (entry.id === id ? { ...entry, ...reply } : entry));
      return { ...current, rect: rectOf(current.element), open: true, entries };
    });

  const showReply = (id: string, reply: Reply) => {
    const element = inflight.current.get(id);
    if (!element) return earlyReplies.current.set(id, reply);
    inflight.current.delete(id);
    const { status, message = '' } = reply;
    const inWindow = asked.current.delete(id) && status !== 'error';
    if (status !== 'done') showAnswer(id, reply);
    const summary = inWindow ? 'Respuesta lista' : `${REPLY_LABEL[status]}: ${message}`.trim();
    setResult({ status, message: summary });
    setLive(current => current && { ...current, endedAt: Date.now() });
    setMark({ status, rect: rectOf(element) });
    setTimeout(() => setMark(undefined), markDurationMs);
  };

  useEffect(
    () =>
      subscribe(message => {
        if (message.type === 'agent') return setAgentConnected(message.connected);
        if (message.type === 'activity') {
          if (!inflight.current.has(message.id)) return;
          return setLive(current => addActivity(current, message));
        }
        if (message.type === 'reply') return showReply(message.id, message);
        void recoverInflight(connection, [...inflight.current.keys()], reply => {
          if (reply.type === 'reply') showReply(reply.id, reply);
        });
      }),
    [],
  );

  useEffect(() => () => stopPick.current?.(), []);

  const togglePick = () => {
    if (picking) {
      stopPick.current?.();
      return setPicking(false);
    }
    setPicking(true);
    stopPick.current = startPick(document, host, select);
  };

  const submit = async (question: string, element: Element, described: PickedElement, requestMode: RequestMode) => {
    if (!question.trim() || sending.current) return;
    sending.current = true;
    const previous = thread?.element === element ? thread.entries : [];
    setResult({ status: 'sending', message: 'Enviando…' });
    try {
      const source = locating.current && (await Promise.race([locating.current, wait(LOCATE_WAIT_MS)]));
      const sent = source ? { ...described, source } : described;
      const replyTo = previous.at(-1)?.id;
      const id = await connection.sendEvent(question, sent, { mode: requestMode, replyTo });
      inflight.current.set(id, element);
      setLive({ startedAt: Date.now(), steps: [] });
      setResult({ status: 'sent', message: 'Enviado, esperando a Claude…' });
      setText('');
      if (requestMode === 'ask') {
        asked.current.add(id);
        const entries = [...previous, { id, question }];
        setThread({ element, target: sent, rect: rectOf(element), open: previous.length > 0, entries });
      }
      const early = earlyReplies.current.get(id);
      if (!early) return;
      earlyReplies.current.delete(id);
      showReply(id, early);
    } catch {
      setResult({ status: 'failed', message: 'No se pudo enviar al servidor' });
    } finally {
      sending.current = false;
    }
  };

  const send = () => {
    if (!picked.current || !target) return;
    void submit(text, picked.current, target, mode);
  };

  const openFile = (file: string, line?: number) => connection.open(file, line).catch(() => false);

  return (
    <>
      <Panel>
        {agentConnected === false && <Notice tone="warning">Sin agente conectado</Notice>}
        <div class="row">
          <Button active={picking} onClick={togglePick}>
            <Logo />
            {picking ? 'Cancelar Pick' : 'Pick'}
          </Button>
          {target && <span class="target">{formatTarget(target)}</span>}
        </div>
        {target && (
          <SegmentedControl
            label="Modo"
            options={MODES}
            value={mode}
            onChange={value => setMode(value as RequestMode)}
          />
        )}
        {target && (
          <div class="row compose">
            <Field value={text} placeholder={PLACEHOLDER[mode]} onChange={setText} onSubmit={send} />
            <Tooltip text="Enviar">
              <Button
                size="icon"
                variant="solid"
                tone="brand"
                aria-label="Enviar"
                onClick={send}
                disabled={!text.trim()}
              >
                <Icon name="send" />
              </Button>
            </Tooltip>
          </div>
        )}
        {live && <LiveActivity live={live} />}
        {result && <div class={`status ${result.status}`}>{result.message}</div>}
      </Panel>
      {mark && <Highlight rect={mark.rect} state={MARK_STATE[mark.status]} />}
      {thread?.open && (
        <AnswerPanel
          rect={thread.rect}
          tag={thread.target.tag}
          title={thread.target.text ?? thread.target.selector}
          location={formatTarget(thread.target)}
          entries={thread.entries}
          live={live}
          onAsk={question => void submit(question, thread.element, thread.target, 'ask')}
          onOpen={openFile}
          onClose={() => setThread(current => current && { ...current, open: false })}
        />
      )}
    </>
  );
};
