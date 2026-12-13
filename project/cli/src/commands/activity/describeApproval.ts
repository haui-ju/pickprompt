import { relative } from 'node:path';

import type { Hook } from './hookSchema';

const VERBS: Record<string, string> = {
  Read: 'Leer',
  Edit: 'Editar',
  Write: 'Escribir',
  Grep: 'Buscar',
  Glob: 'Buscar',
};

const TOOL_IN_MESSAGE = /\buse\s+(\w+)/i;

const describeTool = (hook: Hook, tool: string) => {
  const { file_path: file, pattern, command = '', description } = hook.tool_input ?? {};
  if (tool === 'Bash') return command.includes('pickprompt') ? undefined : (description ?? 'Ejecutar un comando');
  const verb = VERBS[tool];
  if (!verb) return `Usar ${tool}`;
  return `${verb} ${file ? relative(hook.cwd, file) : `"${pattern ?? ''}"`}`;
};

const describeNotification = ({ notification_type: type, message = '' }: Hook) => {
  if (type !== 'permission_prompt') return undefined;
  const tool = TOOL_IN_MESSAGE.exec(message)?.[1];
  return tool ? `Usar ${tool}` : 'Una herramienta';
};

export const describeApproval = (hook: Hook) => {
  if (hook.hook_event_name === 'Notification') return describeNotification(hook);
  return describeTool(hook, hook.tool_name ?? '');
};
