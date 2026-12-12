import { describe, expect, it } from 'vitest';

import { sendActivity } from '../../src/commands/activity';
import { toActivity } from '../../src/commands/toActivity';

const hook = (extra: object) => ({ hook_event_name: 'PreToolUse', cwd: '/app', ...extra });

describe('toActivity', () => {
  it('describe una lectura con la ruta relativa y sin contenido', () => {
    const input = hook({ tool_name: 'Read', tool_input: { file_path: '/app/lib/pricing.ts' } });
    expect(toActivity(input)?.activity).toEqual({ kind: 'tool', text: 'Leyendo lib/pricing.ts' });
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

  it('pasa el texto de MessageDisplay con su índice', () => {
    const input = { hook_event_name: 'MessageDisplay', cwd: '/app', delta: 'Hola', message_id: 'm', index: 1 };
    expect(toActivity(input)?.activity).toEqual({ kind: 'text', text: 'Hola', messageId: 'm', index: 1 });
  });

  it('ignora herramientas sin descripción y entradas inválidas', () => {
    expect(toActivity(hook({ tool_name: 'Bash' }))).toBeUndefined();
    expect(toActivity({})).toBeUndefined();
  });
});

describe('sendActivity', () => {
  it('no hace nada cuando no hay servidor', async () => {
    const input = JSON.stringify(hook({ tool_name: 'Read', tool_input: { file_path: '/app/a.ts' } }));
    await expect(sendActivity('/no-existe', input)).resolves.toBeUndefined();
  });
});
