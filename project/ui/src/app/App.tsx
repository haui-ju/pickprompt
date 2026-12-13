import { useEffect, useLayoutEffect, useState } from 'preact/hooks';

import { Panel } from '../components/Panel';
import { AgentNotice } from './AgentNotice';
import { AnswerPanel } from './AnswerPanel';
import { Composer } from './Composer';
import { ElementMark } from './ElementMark';
import { OriginNotice } from './OriginNotice';
import { PickBar } from './PickBar';
import { QueueList } from './QueueList';
import { RequestStatus } from './RequestStatus';
import type { BusMessage } from './store/BusMessage';
import { pickStore } from './store/pickStore';
import { requestStore } from './store/requestStore';
import type { Session } from './store/session';
import { startSession } from './store/startSession';

export type { BusMessage };

export interface AppProps extends Omit<Session, 'markDurationMs'> {
  subscribe: (handler: (message: BusMessage) => void) => () => void;
  markDurationMs?: number;
}

export const App = ({ host, connection, subscribe, markDurationMs = 3000 }: AppProps) => {
  useState(() => startSession({ host, connection, markDurationMs }));

  useLayoutEffect(() => subscribe(requestStore.getState().receive), []);
  useEffect(() => () => pickStore.getState().stop?.(), []);

  return (
    <>
      <Panel>
        <OriginNotice />
        <AgentNotice />
        <PickBar />
        <Composer />
        <RequestStatus />
        <QueueList />
      </Panel>
      <ElementMark />
      <AnswerPanel />
    </>
  );
};
