import type { Session } from '@pickprompt/server/readSession';

import { request } from '../../client/request';
import { pollEventSchema } from './pollEventSchema';

const forwardBlock = async (block: string, session: Session, out: (line: string) => void) => {
  const name = block.match(/^event: (.+)$/m)?.[1];
  const data = block.match(/^data: (.+)$/m)?.[1];
  if (name !== 'prompt' || !data) return;
  const { id, prompt, element } = pollEventSchema.parse(JSON.parse(data));
  out(JSON.stringify({ type: 'prompt', id, prompt, element }));
  await request(session, `/agent/ack/${id}`, { method: 'POST', body: '{}' });
};

export const consumeEvents = async (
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
    for (const block of blocks) await forwardBlock(block, session, out);
  }
};
