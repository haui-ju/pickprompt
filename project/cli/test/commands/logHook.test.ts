import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, expect, it } from 'vitest';

import { logHook } from '../../src/commands/logHook';

let cwd: string;
const log = () => join(cwd, '.pickprompt', 'hooks.log');

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-log-'));
});

afterEach(() => rmSync(cwd, { recursive: true, force: true }));

it('anota el hook sin guardar el texto', () => {
  mkdirSync(join(cwd, '.pickprompt'));
  logHook(cwd, { hook_event_name: 'MessageDisplay', delta: 'secreto', index: 2, final: false }, 'enviado');
  expect(readFileSync(log(), 'utf8')).toContain('MessageDisplay tanda=2 final=false letras=7 -> enviado');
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
