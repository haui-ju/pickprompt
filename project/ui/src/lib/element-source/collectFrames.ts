import type { RawFrame } from '@pickprompt/common/rawFrameSchema';

import type { FrameworkAdapter } from './frameworks/FrameworkAdapter';
import { reactAdapter } from './frameworks/reactAdapter';

const ADAPTERS: FrameworkAdapter[] = [reactAdapter];

export const collectFrames = (element: Element): RawFrame[] => {
  for (const adapter of ADAPTERS) {
    const frames = adapter.collect(element);
    if (frames?.length) return frames;
  }
  return [];
};
