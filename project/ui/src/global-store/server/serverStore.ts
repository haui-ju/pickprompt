import type { ShortcutsView } from '@pickprompt/common/shortcutKeys';
import type { Theme } from '@pickprompt/common/theme';
import { createStore } from 'zustand/vanilla';

import { session } from '../session/session';

interface ServerState {
  agentConnected?: boolean;
  rejectedOrigin?: string;
  down?: boolean;
  theme: Theme;
  shortcuts: ShortcutsView;
  applyShortcuts: (shortcuts: ShortcutsView) => void;
  applyTheme: (theme: Theme) => void;
  chooseTheme: (theme: Theme) => void;
}

const DEFAULT_VIEW: ShortcutsView = {
  pick: { name: 'Alt+P', signature: '1000KeyP' },
  through: { name: 'Tab', signature: '0000Tab' },
  area: { name: 'Alt+S', signature: '1000KeyS' },
  pause: { name: 'Alt+A', signature: '1000KeyA' },
  markdown: { name: 'Alt+M', signature: '1000KeyM' },
};

export const serverStore = createStore<ServerState>()((set, get) => ({
  theme: 'system',
  shortcuts: DEFAULT_VIEW,
  applyShortcuts: shortcuts => {
    const merged = { ...DEFAULT_VIEW, ...shortcuts };
    session.setPickKey?.(merged.pick.signature);
    set({ shortcuts: merged });
  },
  applyTheme: theme => {
    localStorage['pp:theme'] = theme;
    if (theme === 'system') session.host.removeAttribute('data-theme');
    else session.host.setAttribute('data-theme', theme);
    set({ theme });
  },
  chooseTheme: theme => {
    get().applyTheme(theme);
    void session.connection.saveTheme(theme).catch(() => false);
  },
}));
