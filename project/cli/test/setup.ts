import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { startServer } from '@pickprompt/server/startServer';

export const setup = async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'pickprompt-cli-'));
  mkdirSync(join(cwd, '.pickprompt'));
  writeFileSync(join(cwd, '.pickprompt/config.yaml'), 'deliverQueued: true\n');
  let server = await startServer({ cwd, port: 0, graceMs: 50 });
  const api = (path: string, body?: unknown, method = body ? 'POST' : 'GET') =>
    fetch(`http://127.0.0.1:${server.port}${path}`, {
      method,
      body: body ? JSON.stringify(body) : undefined,
      headers: { 'content-type': 'application/json', 'x-pickprompt-token': server.token },
    });
  return {
    cwd,
    api,
    get server() {
      return server;
    },
    restart: async () => {
      await server.close();
      server = await startServer({ cwd, port: 0, graceMs: 50 });
    },
    cleanup: async () => {
      await server.close();
      rmSync(cwd, { recursive: true, force: true });
    },
  };
};

export const until = async (check: () => boolean | Promise<boolean>, ms = 3000) => {
  const start = Date.now();
  while (!(await check())) {
    if (Date.now() - start > ms) throw new Error('timeout esperando la condición');
    await new Promise(resolve => setTimeout(resolve, 10));
  }
};
