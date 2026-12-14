import { useEffect, useLayoutEffect, useState } from 'preact/hooks';

import { AnswerPanel } from './AnswerPanel';
import { Composer } from './Composer';
import { Dock } from './Dock';
import { ElementCard } from './ElementCard';
import { ElementMark } from './ElementMark';
import { HoverHighlight } from './HoverHighlight';
import { useShortcutKeys } from './keyboard/useShortcutKeys';
import { PickList } from './PickList';
import { PinMarks } from './PinMarks';
import { SlotMark } from './SlotMark';
import type { BusMessage } from './store/BusMessage';
import { dockStore } from './store/dockStore';
import { pickStore } from './store/pickStore';
import { requestStore } from './store/requestStore';
import type { Session } from './store/session';
import { startSession } from './store/startSession';
import { useStore } from './store/useStore';

export type { BusMessage };

export interface AppProps extends Omit<Session, 'markDurationMs'> {
  subscribe: (handler: (message: BusMessage) => void) => () => void;
  markDurationMs?: number;
}

export const App = ({
  host,
  connection,
  subscribe,
  minimize,
  capture,
  readSelection,
  drawArea,
  logs,
  setPickKey,
  openShortcuts,
  copyMarkdown,
  togglePause,
  openHistory,
  preview,
  markDurationMs = 3000,
}: AppProps) => {
  useState(() =>
    startSession({
      host,
      connection,
      minimize,
      capture,
      readSelection,
      drawArea,
      logs,
      setPickKey,
      openShortcuts,
      copyMarkdown,
      togglePause,
      openHistory,
      preview,
      markDurationMs,
    }),
  );
  const open = useStore(dockStore, state => state.open);

  useLayoutEffect(() => subscribe(requestStore.getState().receive), []);
  useEffect(() => () => pickStore.getState().stop?.(), []);
  useShortcutKeys();

  if (!open) return null;

  return (
    <>
      <Dock />
      <HoverHighlight />
      <ElementMark />
      <SlotMark />
      <PinMarks />
      <Composer />
      <PickList />
      <ElementCard />
      <AnswerPanel />
    </>
  );
};
