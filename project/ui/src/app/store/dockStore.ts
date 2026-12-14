import { createStore } from 'zustand/vanilla';

import { pickStore } from './pickStore';
import { session } from './session';

interface DockState {
  open: boolean;
  paused: boolean;
  show: (pick: boolean) => void;
  toggle: () => void;
  minimize: () => void;
  togglePause: () => Promise<void>;
}

export const dockStore = createStore<DockState>()((set, get) => ({
  open: true,
  paused: false,
  show: pick => {
    set({ open: true });
    if (pick && !pickStore.getState().picking) pickStore.getState().togglePick();
  },
  toggle: () => {
    if (!get().open) return get().show(true);
    pickStore.getState().togglePick();
  },
  togglePause: async () => {
    const paused = await session.togglePause?.();
    if (paused !== undefined) set({ paused });
  },
  minimize: () => {
    pickStore.getState().cancel();
    set({ open: false });
    session.minimize?.();
  },
}));
