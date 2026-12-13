import { text } from 'node:stream/consumers';

import { readSession } from '@pickprompt/server/readSession';

import { request } from '../../client/request';
import { logHook } from './logHook';
import { toActivity } from './toActivity';

const forward = async (cwd: string, input: unknown) => {
  const hook = toActivity(input);
  if (!hook) return 'ignorado';
  const session = readSession(hook.cwd) ?? readSession(cwd);
  if (!session) return 'sin servidor';
  const res = await request(session, '/agent/activity', { method: 'POST', body: JSON.stringify(hook.activity) });
  return res.ok ? 'enviado' : `rechazado ${res.status}`;
};

export const sendActivity = async (cwd: string, input: string) => {
  const data: unknown = JSON.parse(input);
  const result = await forward(cwd, data).catch(() => 'sin respuesta del servidor');
  logHook(cwd, data, result);
};

export const activity = async (cwd: string) => {
  await sendActivity(cwd, await text(process.stdin)).catch(() => undefined);
};
