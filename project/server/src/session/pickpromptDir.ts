import { join } from 'node:path';

export const pickpromptDir = (cwd: string) => join(cwd, '.pickprompt');
