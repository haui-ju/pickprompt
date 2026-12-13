import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { CliError } from '../../../src/client/CliError';
import { history } from '../../../src/commands/history/history';
import { historyClear } from '../../../src/commands/history/historyClear';

import { setup } from '../../setup';

type Env = Awaited<ReturnType<typeof setup>>;
let env: Env;

const create = async (body: Record<string, unknown>) => (await (await env.api('/events', body)).json()).id as string;

const answered = async (body: Record<string, unknown>, status: string, message: string) => {
  const id = await create(body);
  await env.api(`/events/${id}/reply`, { status, message });
  return id;
};

const lines = (options: unknown = {}) => {
  const out: Record<string, unknown>[] = [];
  history(env.cwd, options, line => out.push(JSON.parse(line)));
  return out;
};

const clear = (options: unknown, now = Date.now()) => {
  const out: string[] = [];
  historyClear(env.cwd, options, now, line => out.push(line));
  return JSON.parse(out[0]);
};

const entryCount = () => {
  const root = join(env.cwd, '.pickprompt/history');
  if (!existsSync(root)) return 0;
  return readdirSync(root).reduce((total, day) => total + readdirSync(join(root, day)).length, 0);
};

beforeEach(async () => {
  env = await setup();
});

afterEach(() => env.cleanup());

describe('pickprompt history', () => {
  it('sin carpeta no imprime nada', async () => {
    expect(lines()).toEqual([]);
  });

  it('imprime una línea por entrada, la más reciente primero, con la ruta de entry.md', async () => {
    await answered(
      { prompt: 'primero', page: '/a', element: { tag: 'button' } },
      'done',
      'Hecho.\n\n## Archivos\n\n- app/page.tsx:3 — el botón',
    );
    await answered({ prompt: 'segundo' }, 'answer', '> sí');
    const result = lines();
    expect(result.map(line => line.prompt)).toEqual(['segundo', 'primero']);
    expect(result[1]).toMatchObject({
      type: 'standard',
      state: 'done',
      page: '/a',
      tag: 'button',
      files: ['app/page.tsx'],
    });
    expect(String(result[1].path)).toMatch(/^\.pickprompt\/history\/.+\/entry\.md$/);
    expect(existsSync(join(env.cwd, String(result[1].path)))).toBe(true);
  });

  it('filtra por estado, por texto y limita', async () => {
    await answered({ prompt: 'cambia el botón Deploy' }, 'done', 'ok');
    await answered({ prompt: 'rompe algo' }, 'error', 'no pude');
    await answered({ prompt: 'otra cosa' }, 'done', 'ok');
    expect(lines({ status: 'error' }).map(line => line.prompt)).toEqual(['rompe algo']);
    expect(lines({ text: 'deploy' }).map(line => line.prompt)).toEqual(['cambia el botón Deploy']);
    expect(lines({ limit: '1' })).toHaveLength(1);
  });

  it('filtra por fecha y rechaza opciones inválidas', async () => {
    await answered({ prompt: 'hoy' }, 'done', 'ok');
    expect(lines({ since: '2999-01-01' })).toEqual([]);
    expect(lines({ since: '2000-01-01' })).toHaveLength(1);
    expect(() => lines({ since: 'ayer' })).toThrow(CliError);
    expect(() => lines({ status: 'raro' })).toThrow(CliError);
  });
});

describe('pickprompt history clear', () => {
  const DAY = 86_400_000;

  it('cuenta sin borrar con --dry-run y borra por antigüedad', async () => {
    await answered({ prompt: 'uno' }, 'done', 'ok');
    await answered({ prompt: 'dos' }, 'done', 'ok');
    const later = Date.now() + 11 * DAY;
    expect(clear({ olderThan: '10', dryRun: true }, later)).toEqual({ entries: 2, deleted: false });
    expect(entryCount()).toBe(2);
    expect(clear({ olderThan: '10' }, Date.now())).toEqual({ entries: 0, deleted: true });
    expect(entryCount()).toBe(2);
    expect(clear({ olderThan: '10' }, later)).toEqual({ entries: 2, deleted: true });
    expect(entryCount()).toBe(0);
  });

  it('borra todo con --all', async () => {
    await answered({ prompt: 'uno' }, 'done', 'ok');
    expect(clear({ all: true })).toEqual({ entries: 1, deleted: true });
    expect(lines()).toEqual([]);
  });

  it('sin criterio falla y no borra nada', async () => {
    await answered({ prompt: 'uno' }, 'done', 'ok');
    expect(() => clear({})).toThrow('--older-than');
    expect(() => clear({ dryRun: true })).toThrow(CliError);
    expect(entryCount()).toBe(1);
  });
});
