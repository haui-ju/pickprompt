import { join } from 'node:path';

import { pickpromptDir } from '../files/pickpromptDir';

export const configPath = (cwd: string) => join(pickpromptDir(cwd), 'config.yaml');
