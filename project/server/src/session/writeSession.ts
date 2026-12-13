import { mkdirSync, writeFileSync } from 'node:fs';

import { pickpromptDir } from '../files/pickpromptDir';
import type { Session } from './Session';
import { sessionPath } from './sessionPath';

export const writeSession = (cwd: string, session: Session) => {
  mkdirSync(pickpromptDir(cwd), { recursive: true });
  writeFileSync(sessionPath(cwd), JSON.stringify(session));
};
