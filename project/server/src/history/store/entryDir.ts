import { join } from 'node:path';

import { formatStamp } from './formatStamp';
import { historyDir } from './historyDir';

export const entryDir = (cwd: string, entry: { id: string; createdAt: number }) => {
  const { date, time } = formatStamp(entry.createdAt);
  return join(historyDir(cwd), date, `${time.replaceAll(':', '-')}-${entry.id}`);
};
