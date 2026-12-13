import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { startServer } from '../../src/startServer';

let cwd: string;

afterEach(() => rmSync(cwd, { recursive: true, force: true }));

describe('bloques de una respuesta', () => {
  it('se guardan en el evento en toda respuesta que no sea un error', async () => {
    cwd = mkdtempSync(join(tmpdir(), 'pickprompt-answer-'));
    mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
    writeFileSync(join(cwd, '.pickprompt/config.yaml'), 'deliverQueued: true\n');
    const server = await startServer({ cwd, port: 0 });
    const call = async (path: string, body?: unknown) =>
      (
        await fetch(`http://localhost:${server.port}${path}`, {
          method: body ? 'POST' : 'GET',
          headers: { 'x-pickprompt-token': server.token, 'content-type': 'application/json' },
          body: body ? JSON.stringify(body) : undefined,
        })
      ).json();
    const answered = async (template: string | undefined, status: string) => {
      const { id } = await call('/events', { prompt: 'x', template });
      await call(`/events/${id}/reply`, { status, message: '> sí' });
      return call(`/events/${id}`);
    };

    expect((await answered('ask', 'answer')).blocks).toEqual([{ type: 'conclusion', content: [{ text: 'sí' }] }]);
    expect((await answered('standard', 'done')).blocks).toEqual([{ type: 'conclusion', content: [{ text: 'sí' }] }]);
    expect((await answered('ask', 'error')).blocks).toBeUndefined();
    expect((await answered(undefined, 'done')).template).toBe('standard');
    await server.close();
  });
});
