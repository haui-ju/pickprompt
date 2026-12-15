import { join } from 'node:path';

import { folderStamp } from './folderStamp';
import { historyDir } from './historyDir';

export const entryDir = (cwd: string, entry: { id: string; createdAt: number }) =>
  join(historyDir(cwd), `${folderStamp(entry.createdAt)}-${entry.id}`);
