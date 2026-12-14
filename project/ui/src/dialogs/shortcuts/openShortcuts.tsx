import type { ShortcutsView } from '@pickprompt/common/shortcutKeys';
import { h } from 'preact';

import type { Connection } from '../../connection/Connection';
import { mountInShadow } from '../../mount/mountInShadow';
import { DIALOG_STYLES } from '../dialogStyles';
import { ShortcutsDialog } from './ShortcutsDialog';

export const openShortcuts = (
  connection: Connection,
  initial: ShortcutsView,
  onChange: (shortcuts: ShortcutsView) => void,
) => {
  const api = {
    save: (changes: Parameters<Connection['saveShortcuts']>[0]) => connection.saveShortcuts(changes),
    reset: () => connection.resetShortcuts(),
  };
  mountInShadow(DIALOG_STYLES, close => h(ShortcutsDialog, { api, initial, onChange, onClose: close }));
};
