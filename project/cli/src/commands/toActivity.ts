import { relative } from 'node:path';

import type { Activity } from '@pickprompt/common/activity';
import { z } from 'zod';

const hookSchema = z.object({
  hook_event_name: z.string(),
  cwd: z.string(),
  tool_name: z.string().optional(),
  tool_input: z
    .object({
      file_path: z.string().optional(),
      pattern: z.string().optional(),
      command: z.string().optional(),
      description: z.string().optional(),
    })
    .optional(),
});

const VERBS: Record<string, string> = {
  Read: 'Leyendo',
  Edit: 'Editando',
  Write: 'Escribiendo',
  Grep: 'Buscando',
  Glob: 'Buscando',
};

export const toActivity = (input: unknown): { cwd: string; activity: Activity } | undefined => {
  const hook = hookSchema.safeParse(input).data;
  if (!hook) return undefined;
  const { cwd, tool_name: tool = '' } = hook;
  if (tool === 'Bash') {
    const { command = '', description } = hook.tool_input ?? {};
    if (command.includes('pickprompt') || !description) return undefined;
    return { cwd, activity: { text: description } };
  }
  const file = hook.tool_input?.file_path;
  const target = file ? relative(cwd, file) : `"${hook.tool_input?.pattern ?? ''}"`;
  return VERBS[tool] ? { cwd, activity: { text: `${VERBS[tool]} ${target}` } } : undefined;
};
