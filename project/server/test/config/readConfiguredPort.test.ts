import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, expect, it } from 'vitest';

import { DEFAULT_PORT, readConfiguredPort } from '../../src/config/readConfiguredPort';

const dirs: string[] = [];
const temp = () => {
  const dir = mkdtempSync(join(tmpdir(), 'pickprompt-'));
  dirs.push(dir);
  return dir;
};

afterEach(() => dirs.splice(0).forEach(dir => rmSync(dir, { recursive: true, force: true })));

it('usa 4300 por defecto', () => {
  expect(readConfiguredPort(temp())).toBe(DEFAULT_PORT);
  expect(DEFAULT_PORT).toBe(4300);
});

it('toma el puerto de .pickprompt/config.json', () => {
  const dir = temp();
  mkdirSync(join(dir, '.pickprompt'));
  writeFileSync(join(dir, '.pickprompt', 'config.json'), JSON.stringify({ port: 4411 }));
  expect(readConfiguredPort(dir)).toBe(4411);
});
