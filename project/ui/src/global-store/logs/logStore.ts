import { createStore } from 'zustand/vanilla';

interface LogState {
  enabled: boolean;
  prefix: string;
}

export const logStore = createStore<LogState>()(() => ({ enabled: false, prefix: '' }));
