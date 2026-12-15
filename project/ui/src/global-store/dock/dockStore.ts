import { createStore } from 'zustand/vanilla';

import { pickStore } from '../pick/pickStore';
import { session } from '../session/session';
import { togglePick } from '../pick/togglePick';
import { cancelPick } from '../pick/cancelPick';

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
    if (pick && !pickStore.getState().picking) togglePick();
  },
  toggle: () => {
    if (!get().open) return get().show(true);
    togglePick();
  },
  togglePause: async () => {
    const paused = await session.togglePause?.();
    if (paused !== undefined) set({ paused });
  },
  minimize: () => {
    cancelPick();
    set({ open: false });
    session.minimize?.();
  },
}));
