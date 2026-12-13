import { join } from 'node:path';

import { pickpromptDir } from '../../files/pickpromptDir';

export const historyDir = (cwd: string) => join(pickpromptDir(cwd), 'history');
