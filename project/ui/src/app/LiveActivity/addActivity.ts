import type { Activity } from '@pickprompt/common/activity';

export interface Live {
  startedAt: number;
  endedAt?: number;
  steps: string[];
}

const MAX_STEPS = 6;

export const addActivity = (live: Live | undefined, { text }: Activity): Live | undefined =>
  live && { ...live, steps: [...live.steps, text].slice(-MAX_STEPS) };
