import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, expect, it } from 'vitest';

import { logHook } from '../../../src/commands/activity/logHook';

let cwd: string;
const log = () => join(cwd, '.pickprompt', 'hooks.log');

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-log-'));
});

afterEach(() => rmSync(cwd, { recursive: true, force: true }));

it('anota el hook y su resultado sin guardar lo que recibe', () => {
  mkdirSync(join(cwd, '.pickprompt'));
  logHook(cwd, { hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command: 'secreto' } }, 'enviado');
  expect(readFileSync(log(), 'utf8')).toContain('PreToolUse Bash -> enviado');
  expect(readFileSync(log(), 'utf8')).not.toContain('secreto');
});

it('no crea la carpeta en un proyecto sin pickprompt', () => {
  logHook(cwd, { hook_event_name: 'PreToolUse', tool_name: 'Read' }, 'sin servidor');
  expect(existsSync(join(cwd, '.pickprompt'))).toBe(false);
});

it('vacía el registro cuando crece demasiado', () => {
  mkdirSync(join(cwd, '.pickprompt'));
  writeFileSync(log(), 'x'.repeat(300 * 1024));
  logHook(cwd, { hook_event_name: 'PreToolUse', tool_name: 'Read' }, 'enviado');
  expect(readFileSync(log(), 'utf8').length).toBeLessThan(200);
});

it('anota el tipo y el mensaje de un aviso de aprobación para comprobar el hook', () => {
  mkdirSync(join(cwd, '.pickprompt'));
  logHook(
    cwd,
    {
      hook_event_name: 'Notification',
      notification_type: 'permission_prompt',
      message: 'Claude needs your permission to use Edit',
    },
    'enviado',
  );
  expect(readFileSync(log(), 'utf8')).toContain(
    'Notification  permission_prompt: Claude needs your permission to use Edit -> enviado',
  );
});
