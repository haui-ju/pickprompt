import type { Activity } from '@pickprompt/common/activity';

export interface Live {
  startedAt: number;
  endedAt?: number;
  steps: string[];
  parts: Record<string, string>;
}

const MAX_STEPS = 6;
const partKey = ({ messageId = '', index = 0 }: Activity) => `${messageId}:${String(index).padStart(5, '0')}`;

export const addActivity = (live: Live | undefined, activity: Activity): Live | undefined => {
  if (!live) return live;
  if (activity.kind === 'tool') return { ...live, steps: [...live.steps, activity.text].slice(-MAX_STEPS) };
  return { ...live, parts: { ...live.parts, [partKey(activity)]: activity.text } };
};
