import { join } from 'node:path';

import { pickpromptDir } from '../../files/pickpromptDir';

export const templatesDir = (cwd: string) => join(pickpromptDir(cwd), 'templates');
