import type { Activity } from '@pickprompt/common/activity';

export interface Live {
  startedAt: number;
  endedAt?: number;
  steps: string[];
  waiting?: string;
}

const MAX_STEPS = 6;

export const addActivity = (live: Live | undefined, { text, waiting }: Activity): Live | undefined => {
  if (!live) return live;
  if (waiting) return { ...live, waiting: live.waiting ?? text };
  return { ...live, waiting: undefined, steps: [...live.steps, text].slice(-MAX_STEPS) };
};
