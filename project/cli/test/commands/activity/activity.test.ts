import { describe, expect, it } from 'vitest';

import { sendActivity } from '../../../src/commands/activity/activity';
import { toActivity } from '../../../src/commands/activity/toActivity';

const hook = (extra: object) => ({ hook_event_name: 'PreToolUse', cwd: '/app', ...extra });

describe('toActivity', () => {
  it('describe una lectura con la ruta relativa y sin contenido', () => {
    const input = hook({ tool_name: 'Read', tool_input: { file_path: '/app/lib/pricing.ts' } });
    expect(toActivity(input)?.activity).toEqual({ text: 'Leyendo lib/pricing.ts' });
  });

  it('describe una búsqueda por su patrón', () => {
    const input = hook({ tool_name: 'Grep', tool_input: { pattern: 'rates' } });
    expect(toActivity(input)?.activity.text).toBe('Buscando "rates"');
  });

  it('de un comando muestra su descripción y nunca el comando', () => {
    const input = hook({ tool_name: 'Bash', tool_input: { command: 'cat .env', description: 'Lee la configuración' } });
    expect(toActivity(input)?.activity.text).toBe('Lee la configuración');
  });

  it('no muestra los comandos de pickprompt', () => {
    const input = hook({ tool_name: 'Bash', tool_input: { command: 'pnpm exec pickprompt reply', description: 'x' } });
    expect(toActivity(input)).toBeUndefined();
  });

  it('ignora herramientas sin descripción y entradas inválidas', () => {
    expect(toActivity(hook({ tool_name: 'Bash' }))).toBeUndefined();
    expect(toActivity({})).toBeUndefined();
  });
});

describe('toActivity: aprobación pendiente', () => {
  const permission = (extra: object) => hook({ hook_event_name: 'PermissionRequest', ...extra });

  it('una edición pendiente dice qué archivo, con ruta relativa', () => {
    const input = permission({ tool_name: 'Edit', tool_input: { file_path: '/app/app/page.tsx' } });
    expect(toActivity(input)?.activity).toEqual({ text: 'Editar app/page.tsx', waiting: true });
  });

  it('un comando pendiente muestra su descripción y nunca el comando', () => {
    const input = permission({
      tool_name: 'Bash',
      tool_input: { command: 'cat .env', description: 'Lee la configuración' },
    });
    expect(toActivity(input)?.activity).toEqual({ text: 'Lee la configuración', waiting: true });
    const bare = permission({ tool_name: 'Bash', tool_input: { command: 'cat .env' } });
    expect(toActivity(bare)?.activity.text).toBe('Ejecutar un comando');
    expect(JSON.stringify(toActivity(bare))).not.toContain('.env');
  });

  it('otra herramienta se nombra y los comandos de pickprompt no avisan', () => {
    expect(toActivity(permission({ tool_name: 'WebFetch' }))?.activity.text).toBe('Usar WebFetch');
    const own = permission({ tool_name: 'Bash', tool_input: { command: 'pnpm exec pickprompt reply x done' } });
    expect(toActivity(own)).toBeUndefined();
  });

  it('un aviso de permiso de Notification se muestra y los demás se ignoran', () => {
    const notice = (type: string, message: string) =>
      hook({ hook_event_name: 'Notification', notification_type: type, message });
    const permissionNotice = notice('permission_prompt', 'Claude needs your permission to use Edit');
    expect(toActivity(permissionNotice)?.activity).toEqual({ text: 'Usar Edit', waiting: true });
    expect(toActivity(notice('idle_prompt', 'Claude is waiting for your input'))).toBeUndefined();
  });
});

describe('sendActivity', () => {
  it('no hace nada cuando no hay servidor', async () => {
    const input = JSON.stringify(hook({ tool_name: 'Read', tool_input: { file_path: '/app/a.ts' } }));
    await expect(sendActivity('/no-existe', input)).resolves.toBeUndefined();
  });
});
