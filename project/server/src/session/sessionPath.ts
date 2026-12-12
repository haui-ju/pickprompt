import { join } from 'node:path';

import { pickpromptDir } from './pickpromptDir';

export const sessionPath = (cwd: string) => join(pickpromptDir(cwd), 'session.json');
