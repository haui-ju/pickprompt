import { rmSync } from 'node:fs';

import { sessionPath } from './sessionPath';

export const removeSession = (cwd: string) => rmSync(sessionPath(cwd), { force: true });
