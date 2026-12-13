import type { PickedElement } from '@pickprompt/common/pickedElement';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';
import type { ServerMessage } from '@pickprompt/common/serverMessage';
import { useEffect, useRef, useState } from 'preact/hooks';

import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { Highlight, type Rect } from '../components/Highlight';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { Notice } from '../components/Notice';
import { Panel } from '../components/Panel';
import { Tooltip } from '../components/Tooltip';
import type { Connection } from '../connection/Connection';
import { recoverInflight } from '../connection/recoverInflight';
import { collectFrames } from '../element-source/collectFrames';
import { describeElement } from '../pick/describeElement';
import { formatTarget } from '../pick/formatTarget';
import { startPick } from '../pick/startPick';
import { addActivity, type Live } from './LiveActivity/addActivity';
import { LiveActivity } from './LiveActivity';

export type BusMessage = ServerMessage | { type: 'reconnected' };

export interface AppProps {
  host: Element;
  connection: Pick<Connection, 'sendEvent' | 'getEvent' | 'locate'>;
  subscribe: (handler: (message: BusMessage) => void) => () => void;
  markDurationMs?: number;
}

interface Mark {
  status: ReplyStatus;
  rect: Rect;
}

interface Result {
  status: ReplyStatus | 'sent' | 'sending' | 'failed';
  message: string;
}

const MARK_STATE = { done: 'done', answer: 'done', error: 'error' } as const;

const LOCATE_WAIT_MS = 500;

const wait = (ms: number) => new Promise<undefined>(resolve => setTimeout(resolve, ms));

const REPLY_LABEL: Record<ReplyStatus, string> = { done: 'Hecho', answer: 'Respuesta', error: 'Error' };

export const App = ({ host, connection, subscribe, markDurationMs = 3000 }: AppProps) => {
  const [agentConnected, setAgentConnected] = useState<boolean>();
  const [picking, setPicking] = useState(false);
  const [target, setTarget] = useState<PickedElement>();
  const [text, setText] = useState('');
  const [result, setResult] = useState<Result>();
  const [mark, setMark] = useState<Mark>();
  const [live, setLive] = useState<Live>();
  const inflight = useRef(new Map<string, Element>());
  const earlyReplies = useRef(new Map<string, { status: ReplyStatus; message?: string }>());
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

  const showReply = (id: string, status: ReplyStatus, message = '') => {
    const element = inflight.current.get(id);
    if (!element) return earlyReplies.current.set(id, { status, message });
    inflight.current.delete(id);
    setResult({ status, message: `${REPLY_LABEL[status]}: ${message}`.trim() });
    setLive(current => current && { ...current, endedAt: Date.now() });
    const { top, left, width, height } = element.getBoundingClientRect();
    setMark({ status, rect: { top, left, width, height } });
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
        if (message.type === 'reply') return showReply(message.id, message.status, message.message);
        void recoverInflight(connection, [...inflight.current.keys()], reply => {
          if (reply.type === 'reply') showReply(reply.id, reply.status, reply.message);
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

  const send = async () => {
    const element = picked.current;
    if (!element || !target || !text.trim() || sending.current) return;
    sending.current = true;
    setResult({ status: 'sending', message: 'Enviando…' });
    try {
      const source = locating.current && (await Promise.race([locating.current, wait(LOCATE_WAIT_MS)]));
      const id = await connection.sendEvent(text, source ? { ...target, source } : target);
      inflight.current.set(id, element);
      setLive({ startedAt: Date.now(), steps: [] });
      setResult({ status: 'sent', message: 'Enviado, esperando a Claude…' });
      setText('');
      const early = earlyReplies.current.get(id);
      if (!early) return;
      earlyReplies.current.delete(id);
      showReply(id, early.status, early.message);
    } catch {
      setResult({ status: 'failed', message: 'No se pudo enviar al servidor' });
    } finally {
      sending.current = false;
    }
  };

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
          <div class="row compose">
            <Field value={text} placeholder="¿Qué quieres cambiar?" onChange={setText} onSubmit={send} />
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
    </>
  );
};
