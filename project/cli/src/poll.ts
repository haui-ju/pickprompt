import { readSession, type Session } from '@pickprompt/server';

import { request } from './client';

interface PollOptions {
  cwd: string;
  takeover?: boolean;
  out?: (line: string) => void;
  signal?: AbortSignal;
  backoffMs?: number;
}

const errorLine = (code: string) => JSON.stringify({ type: 'error', code });

const consume = async (
  body: ReadableStream<Uint8Array>,
  session: Session,
  out: (line: string) => void,
) => {
  const decoder = new TextDecoder();
  let buffer = '';
  for await (const chunk of body) {
    buffer += decoder.decode(chunk, { stream: true });
    const blocks = buffer.split('\n\n');
    buffer = blocks.pop() ?? '';
    for (const block of blocks) {
      const name = block.match(/^event: (.+)$/m)?.[1];
      const data = block.match(/^data: (.+)$/m)?.[1];
      if (name !== 'prompt' || !data) continue;
      const { id, prompt, element } = JSON.parse(data);
      out(JSON.stringify({ type: 'prompt', id, prompt, element }));
      await request(session, `/agent/ack/${id}`, { method: 'POST', body: '{}' });
    }
  }
};

export const poll = async ({ cwd, takeover, out = console.log, signal, backoffMs = 500 }: PollOptions) => {
  let attempt = 0;
  let firstConnection = true;
  while (!signal?.aborted) {
    const session = readSession(cwd);
    if (!session && firstConnection) {
      out(errorLine('server_unavailable'));
      return 1;
    }
    if (session) {
      try {
        const query = takeover && firstConnection ? '?takeover=1' : '';
        const res = await request(session, `/agent/stream${query}`, { signal });
        if (res.status === 409) {
          out(errorLine('agent_already_listening'));
          return 1;
        }
        if (res.ok && res.body) {
          attempt = 0;
          await consume(res.body, session, out);
        }
      } catch {
        if (signal?.aborted) return 0;
      }
    }
    firstConnection = false;
    await new Promise(resolve => setTimeout(resolve, Math.min(backoffMs * 2 ** attempt++, 5000)));
  }
  return 0;
};
