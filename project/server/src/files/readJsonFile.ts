import { readFileSync } from 'node:fs';

import type { z } from 'zod';

export const readJsonFile = <Schema extends z.ZodType>(path: string, schema: Schema): z.infer<Schema> | undefined => {
  try {
    return schema.safeParse(JSON.parse(readFileSync(path, 'utf8'))).data;
  } catch {
    return undefined;
  }
};
