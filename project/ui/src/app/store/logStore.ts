import { createStore } from 'zustand/vanilla';

import { filterLogs } from '../../logs/filterLogs';
import { session } from './session';

interface LogState {
  enabled: boolean;
  prefix: string;
}

export const logStore = createStore<LogState>()(() => ({ enabled: false, prefix: '' }));

export const attachedLogs = () => {
  const { enabled, prefix } = logStore.getState();
  return enabled ? filterLogs(session.logs?.() ?? [], prefix) : undefined;
};
