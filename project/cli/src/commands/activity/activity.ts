import { text } from 'node:stream/consumers';

import { sendActivity } from './sendActivity';

export const activity = async (cwd: string) => {
  await sendActivity(cwd, await text(process.stdin)).catch(() => undefined);
};
