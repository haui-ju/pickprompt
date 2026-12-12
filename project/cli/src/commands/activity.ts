import { text } from 'node:stream/consumers';

import { readSession } from '@pickprompt/server/readSession';

import { request } from '../client/request';
import { toActivity } from './toActivity';

export const sendActivity = async (cwd: string, input: string) => {
  const hook = toActivity(JSON.parse(input));
  const session = hook && (readSession(hook.cwd) ?? readSession(cwd));
  if (!hook || !session) return;
  await request(session, '/agent/activity', { method: 'POST', body: JSON.stringify(hook.activity) });
};

export const activity = async (cwd: string) => {
  await sendActivity(cwd, await text(process.stdin)).catch(() => undefined);
};
