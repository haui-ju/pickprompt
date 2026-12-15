import { useEffect, useLayoutEffect, useState } from 'preact/hooks';

import { AnswerPanel } from '../AnswerPanel';
import { Composer } from '../Composer';
import { Dock } from '../Dock';
import { ElementCard } from '../ElementCard';
import { ElementMark } from '../ElementMark';
import { HoverHighlight } from '../HoverHighlight';
import { useShortcutKeys } from './useShortcutKeys';
import { PickList } from '../PickList';
import { PinMarks } from '../PinMarks';
import { SlotMark } from '../SlotMark';
import type { BusMessage } from '../../global-store/bus/BusMessage';
import { dockStore } from '../../global-store/dock/dockStore';
import { pickStore } from '../../global-store/pick/pickStore';
import type { Session } from '../../global-store/session/session';
import { startSession } from '../../global-store/session/startSession';
import { useStore } from '../../lib/store';
import { routeMessage } from '../../global-store/bus/routeMessage';

interface AppProps extends Omit<Session, 'markDurationMs'> {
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

  useLayoutEffect(() => subscribe(routeMessage), []);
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
