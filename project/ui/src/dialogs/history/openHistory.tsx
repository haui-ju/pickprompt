import { h } from 'preact';

import { session } from '../../app/store/session';
import type { Connection } from '../../connection/Connection';
import { DIALOG_STYLES } from '../dialogStyles';
import { mountInShadow } from '../../mount/mountInShadow';
import { HistoryDialog } from './HistoryDialog';
import { historyApi } from './historyApi';

export const openHistory = (connection: Connection) => {
  Object.assign(session, { connection });
  mountInShadow(DIALOG_STYLES, close => h(HistoryDialog, { api: historyApi(connection), onClose: close }));
};
