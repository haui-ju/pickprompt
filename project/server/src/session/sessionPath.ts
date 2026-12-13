import { join } from 'node:path';

import { pickpromptDir } from '../files/pickpromptDir';

export const sessionPath = (cwd: string) => join(pickpromptDir(cwd), 'session.json');
