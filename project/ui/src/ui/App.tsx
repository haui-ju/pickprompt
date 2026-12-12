import type { PickedElement } from '@pickprompt/common/pickedElement';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';
import type { ServerMessage } from '@pickprompt/common/serverMessage';
import { useEffect, useRef, useState } from 'preact/hooks';

import type { Connection } from '../connection/Connection';
import { recoverInflight } from '../connection/recoverInflight';
import { buildSelector } from '../pick/buildSelector';
import { startPick } from '../pick/startPick';
import { addActivity, type Live } from './addActivity';
import { LiveActivity } from './LiveActivity';

export type BusMessage = ServerMessage | { type: 'reconnected' };

export interface AppProps {
  host: Element;
  connection: Pick<Connection, 'sendEvent' | 'getEvent'>;
  subscribe: (handler: (message: BusMessage) => void) => () => void;
  markDurationMs?: number;
}

interface Mark {
  status: ReplyStatus;
  rect: { top: number; left: number; width: number; height: number };
}

interface Result {
  status: ReplyStatus | 'sent' | 'sending' | 'failed';
  message: string;
}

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
  const answered = useRef<string | undefined>(undefined);
  const picked = useRef<Element | undefined>(undefined);
  const stopPick = useRef<(() => void) | undefined>(undefined);

  const showReply = (id: string, status: ReplyStatus, message = '') => {
    const element = inflight.current.get(id);
    if (!element) return;
    inflight.current.delete(id);
    answered.current = id;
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
          if (!inflight.current.has(message.id) && answered.current !== message.id) return;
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
    stopPick.current = startPick(document, host, element => {
      picked.current = element;
      setTarget({ tag: element.tagName.toLowerCase(), selector: buildSelector(element) });
      setPicking(false);
    });
  };

  const send = async () => {
    const element = picked.current;
    if (!element || !target || !text.trim()) return;
    setResult({ status: 'sending', message: 'Enviando…' });
    try {
      const id = await connection.sendEvent(text, target);
      inflight.current.set(id, element);
      answered.current = undefined;
      setLive({ startedAt: Date.now(), steps: [], parts: {} });
      setResult({ status: 'sent', message: 'Enviado, esperando a Claude…' });
      setText('');
    } catch {
      setResult({ status: 'failed', message: 'No se pudo enviar al servidor' });
    }
  };

  return (
    <>
      <div class="panel">
        {agentConnected === false && <div class="warning">Sin agente conectado</div>}
        <div class="row">
          <button class={picking ? 'active' : ''} onClick={togglePick}>
            {picking ? 'Cancelar Pick' : 'Pick'}
          </button>
          {target && <span class="target">{`<${target.tag}> ${target.selector}`}</span>}
        </div>
        {target && (
          <>
            <textarea
              placeholder="¿Qué quieres cambiar?"
              value={text}
              onInput={event => setText((event.target as HTMLTextAreaElement).value)}
            />
            <div class="row">
              <button onClick={send} disabled={!text.trim()}>
                Enviar
              </button>
            </div>
          </>
        )}
        {live && <LiveActivity live={live} />}
        {result && <div class={`status ${result.status}`}>{result.message}</div>}
      </div>
      {mark && <div class={`mark ${mark.status}`} style={mark.rect} />}
    </>
  );
};
