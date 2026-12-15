import { h } from 'preact';

import { session } from '../../global-store/session/session';
import type { Connection } from '../../lib/connection';
import { mountInShadow } from '../common/mountInShadow';
import { HistoryDialog } from './index';
import { historyApi } from './historyApi';

export const openHistory = (connection: Connection) => {
  Object.assign(session, { connection });
  mountInShadow(close => h(HistoryDialog, { api: historyApi(connection), onClose: close }));
};
