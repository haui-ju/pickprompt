import type { ShortcutsView } from '@pickprompt/common/shortcutKeys';
import { h } from 'preact';

import type { Connection } from '../../lib/connection';
import { mountInShadow } from '../common/mountInShadow';
import { ShortcutsDialog } from './index';

export const openShortcuts = (
  connection: Connection,
  initial: ShortcutsView,
  onChange: (shortcuts: ShortcutsView) => void,
) => {
  const api = {
    save: (changes: Parameters<Connection['saveShortcuts']>[0]) => connection.saveShortcuts(changes),
    reset: () => connection.resetShortcuts(),
  };
  mountInShadow(close => h(ShortcutsDialog, { api, initial, onChange, onClose: close }));
};
