import { relative } from 'node:path';

import type { Activity } from '@pickprompt/common/activity';
import { describeApproval } from './describeApproval';
import { describeCommand } from './describeCommand';
import { hookSchema } from './hookSchema';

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
  if (hook.hook_event_name === 'PermissionRequest' || hook.hook_event_name === 'Notification') {
    const text = describeApproval(hook);
    return text ? { cwd, activity: { text, waiting: true } } : undefined;
  }
  if (tool === 'Bash') {
    const { command = '', description } = hook.tool_input ?? {};
    const text = description && !command.includes('pickprompt') ? description : describeCommand(command);
    return text ? { cwd, activity: { text } } : undefined;
  }
  if (tool === 'Agent' || tool === 'Task') {
    const { model, description = '' } = hook.tool_input ?? {};
    const who = model ? `Subagente (${model})` : 'Subagente';
    return { cwd, activity: { text: description ? `${who}: ${description}` : who } };
  }
  const file = hook.tool_input?.file_path;
  const target = file ? relative(cwd, file) : `"${hook.tool_input?.pattern ?? ''}"`;
  return VERBS[tool] ? { cwd, activity: { text: `${VERBS[tool]} ${target}` } } : undefined;
};
