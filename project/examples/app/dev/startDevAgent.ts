import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { startFakeAgent } from '../test/support/startFakeAgent.ts';

const SESSION_FILE = join(import.meta.dirname, '../.pickprompt/session.json');
const WORKING_DELAY_MS = 2500;
const RETRY_MS = 500;

interface Session {
  port: number;
  token: string;
  pid: number;
}

const isAlive = (pid: number) => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
};

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const readLiveSession = (): Session | undefined => {
  try {
    const session: Session = JSON.parse(readFileSync(SESSION_FILE, 'utf8'));
    return isAlive(session.pid) ? session : undefined;
  } catch {
    return undefined;
  }
};

const respond = async (prompt: string) => {
  await wait(WORKING_DELAY_MS);
  if (prompt.includes('?')) return { status: 'answer' as const, message: `Respuesta simulada a: ${prompt}` };
  if (prompt.toLowerCase().includes('error')) return { status: 'error' as const, message: 'Error simulado' };
  return { status: 'done' as const, message: `Hecho (simulado): ${prompt}` };
};

const connect = async () => {
  for (;;) {
    const session = readLiveSession();
    const origin = session && `http://127.0.0.1:${session.port}`;
    const agent = session && (await startFakeAgent(origin!, session.token, respond).catch(() => undefined));
    if (agent) return origin;
    await wait(RETRY_MS);
  }
};

console.log(`agente simulado conectado a ${await connect()}`);
