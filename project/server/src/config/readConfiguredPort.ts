import { join } from 'node:path';

import { z } from 'zod';

import { pickpromptDir } from '../session/pickpromptDir';
import { readJsonFile } from '../session/readJsonFile';

export const DEFAULT_PORT = 4300;

const configSchema = z.object({ port: z.coerce.number().int().optional() });

export const readConfiguredPort = (cwd: string) =>
  readJsonFile(join(pickpromptDir(cwd), 'config.json'), configSchema)?.port ?? DEFAULT_PORT;
