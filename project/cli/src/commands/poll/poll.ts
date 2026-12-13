import { ERROR_CODES } from '@pickprompt/common/errorCodes';
import { readSession, type Session } from '@pickprompt/server/readSession';

import { request } from '../../client/request';
import { consumeEvents } from './consumeEvents';

interface PollOptions {
  cwd: string;
  takeover?: boolean;
  out?: (line: string) => void;
  signal?: AbortSignal;
  backoffMs?: number;
  giveUpMs?: number;
}

interface Connection {
  session: Session;
  takeover: boolean;
  out: (line: string) => void;
  signal?: AbortSignal;
  onConnected: () => void;
}

const errorLine = (code: string) => JSON.stringify({ type: 'error', code });

const listenOnce = async ({ session, takeover, out, signal, onConnected }: Connection) => {
  const query = takeover ? '?takeover=1' : '';
  const res = await request(session, `/agent/stream${query}`, { signal });
  if (res.status === 409) return 'busy';
  if (!res.ok || !res.body) return 'closed';
  onConnected();
  await consumeEvents(res.body, session, out);
  return 'closed';
};

export const poll = async ({
  cwd,
  takeover,
  out = console.log,
  signal,
  backoffMs = 500,
  giveUpMs = 30_000,
}: PollOptions) => {
  let attempt = 0;
  let firstConnection = true;
  let downSince: number | undefined;
  const onConnected = () => {
    attempt = 0;
    downSince = undefined;
  };

  while (!signal?.aborted) {
    const session = readSession(cwd);
    if (!session && firstConnection) {
      out(errorLine('server_unavailable'));
      return 1;
    }
    const connection = session && { session, takeover: !!takeover && firstConnection, out, signal, onConnected };
    const result = connection && (await listenOnce(connection).catch(() => 'closed'));
    if (result === 'busy') {
      out(errorLine(ERROR_CODES.alreadyListening));
      return 1;
    }
    if (signal?.aborted) return 0;
    firstConnection = false;
    downSince ??= Date.now();
    if (Date.now() - downSince >= giveUpMs) {
      out(errorLine('server_unavailable'));
      return 1;
    }
    await new Promise(resolve => setTimeout(resolve, Math.min(backoffMs * 2 ** attempt++, 5000)));
  }
  return 0;
};
