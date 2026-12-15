import type { Live } from './addActivity';

export const endedLive = (current: { live?: Live; liveId?: string }, id: string, endedAt: number) =>
  current.live && current.liveId === id ? { ...current.live, waiting: undefined, endedAt } : current.live;
