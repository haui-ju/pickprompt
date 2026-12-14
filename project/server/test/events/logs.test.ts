import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { startServer } from '../../src/startServer';

let cwd: string;

afterEach(() => rmSync(cwd, { recursive: true, force: true }));

describe('logs del navegador en el evento', () => {
  it('el evento los conserva y uno con un nivel desconocido se rechaza', async () => {
    cwd = mkdtempSync(join(tmpdir(), 'pickprompt-logs-'));
    mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
    writeFileSync(join(cwd, '.pickprompt/config.yaml'), 'deliverQueued: true\n');
    const server = await startServer({ cwd, port: 0 });
    const post = (logs: unknown) =>
      fetch(`http://localhost:${server.port}/events`, {
        method: 'POST',
        headers: { 'x-pickprompt-token': server.token, 'content-type': 'application/json' },
        body: JSON.stringify({ prompt: 'x', logs }),
      });
    const logs = [{ level: 'error', text: 'app: falló' }];
    const { id } = await (await post(logs)).json();
    const saved = await (
      await fetch(`http://localhost:${server.port}/events/${id}`, { headers: { 'x-pickprompt-token': server.token } })
    ).json();
    expect(saved.logs).toEqual(logs);
    expect((await post([{ level: 'trace', text: 'a' }])).status).toBe(400);
    await server.close();
  });
});
