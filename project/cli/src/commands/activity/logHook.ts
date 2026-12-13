import { appendFileSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { z } from 'zod';

const MAX_LOG_BYTES = 256 * 1024;

const entrySchema = z.object({ hook_event_name: z.string(), tool_name: z.string().optional() });

export const logHook = (cwd: string, input: unknown, result: string, now = new Date()) => {
  const dir = join(cwd, '.pickprompt');
  const entry = entrySchema.safeParse(input).data;
  if (!entry || !existsSync(dir)) return;
  const file = join(dir, 'hooks.log');
  if (existsSync(file) && statSync(file).size > MAX_LOG_BYTES) writeFileSync(file, '');
  const { hook_event_name: event, tool_name: tool = '' } = entry;
  appendFileSync(file, `${now.toISOString()} ${event} ${tool} -> ${result}\n`);
};
