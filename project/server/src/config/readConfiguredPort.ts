import { join } from 'node:path';

import { z } from 'zod';

import { pickpromptDir } from '../files/pickpromptDir';
import { readJsonFile } from '../files/readJsonFile';

export const DEFAULT_PORT = 4300;

const configSchema = z.object({ port: z.coerce.number().int().optional() });

export const readConfiguredPort = (cwd: string) =>
  readJsonFile(join(pickpromptDir(cwd), 'config.json'), configSchema)?.port ?? DEFAULT_PORT;
