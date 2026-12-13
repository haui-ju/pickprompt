import { h } from 'preact';

import { session } from '../../app/store/session';
import type { Connection } from '../../connection/Connection';
import { mountDialog } from '../mountDialog';
import { HistoryDialog } from './HistoryDialog';
import { historyApi } from './historyApi';

export const openHistory = (connection: Connection) => {
  Object.assign(session, { connection });
  mountDialog(close => h(HistoryDialog, { api: historyApi(connection), onClose: close }));
};
