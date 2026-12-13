import { useEffect, useLayoutEffect, useState } from 'preact/hooks';

import { AnswerPanel } from './AnswerPanel';
import { Composer } from './Composer';
import { Dock } from './Dock';
import { ElementCard } from './ElementCard';
import { ElementMark } from './ElementMark';
import { HoverHighlight } from './HoverHighlight';
import { SlotMark } from './SlotMark';
import type { BusMessage } from './store/BusMessage';
import { dockStore } from './store/dockStore';
import { pickStore } from './store/pickStore';
import { requestStore } from './store/requestStore';
import type { Session } from './store/session';
import { startSession } from './store/startSession';
import { useStore } from './store/useStore';

export type { BusMessage };

export interface AppProps extends Omit<Session, 'markDurationMs' | 'capture'> {
  capture?: Session['capture'];
  subscribe: (handler: (message: BusMessage) => void) => () => void;
  markDurationMs?: number;
}

const NO_CAPTURE = () => Promise.reject(new Error('capture'));

export const App = ({
  host,
  connection,
  subscribe,
  minimize,
  capture = NO_CAPTURE,
  markDurationMs = 3000,
}: AppProps) => {
  useState(() => startSession({ host, connection, minimize, capture, markDurationMs }));
  const open = useStore(dockStore, state => state.open);

  useLayoutEffect(() => subscribe(requestStore.getState().receive), []);
  useEffect(() => () => pickStore.getState().stop?.(), []);

  if (!open) return null;

  return (
    <>
      <Dock />
      <HoverHighlight />
      <ElementMark />
      <SlotMark />
      <Composer />
      <ElementCard />
      <AnswerPanel />
    </>
  );
};
