import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, expect, it } from 'vitest';

import { readSession } from '../../src/session/readSession';
import { removeSession } from '../../src/session/removeSession';
import { writeSession } from '../../src/session/writeSession';

let cwd: string;
const writeRaw = (content: string) => {
  mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
  writeFileSync(join(cwd, '.pickprompt', 'session.json'), content);
};

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-session-'));
});

afterEach(() => rmSync(cwd, { recursive: true, force: true }));

it('devuelve undefined cuando no hay archivo', () => {
  expect(readSession(cwd)).toBeUndefined();
});

it.each(['no es json', '{"port":"x"}', 'null'])('devuelve undefined con un archivo inválido: %s', content => {
  writeRaw(content);
  expect(readSession(cwd)).toBeUndefined();
});

it('lee lo que se escribió y lo pierde al borrarlo', () => {
  const session = { port: 4300, token: 't', pid: 1 };
  writeSession(cwd, session);
  expect(readSession(cwd)).toEqual(session);
  removeSession(cwd);
  expect(readSession(cwd)).toBeUndefined();
});
