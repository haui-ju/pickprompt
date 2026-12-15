import { filterLogs } from '../../lib/logs';
import { session } from '../session/session';

export const matchingLogs = (prefix: string) => filterLogs(session.logs?.() ?? [], prefix);
