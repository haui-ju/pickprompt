import { join } from 'node:path';

import { pickpromptDir } from '../../files/pickpromptDir';

export const shortcutsPath = (cwd: string) => join(pickpromptDir(cwd), 'shortcuts.yaml');
