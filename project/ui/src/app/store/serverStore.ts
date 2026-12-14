import type { Shortcut } from '@pickprompt/common/shortcut';
import type { Theme } from '@pickprompt/common/theme';
import { createStore } from 'zustand/vanilla';

import { session } from './session';

interface ServerState {
  agentConnected?: boolean;
  rejectedOrigin?: string;
  down?: boolean;
  theme: Theme;
  through: Shortcut;
  applyTheme: (theme: Theme) => void;
  chooseTheme: (theme: Theme) => void;
}

export const serverStore = createStore<ServerState>()((set, get) => ({
  theme: 'system',
  through: { name: 'Tab', signature: '0000Tab' },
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
