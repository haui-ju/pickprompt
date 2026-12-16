import type { RawFrame } from '@pickprompt/common/rawFrameSchema';

import { angularAdapter } from './frameworks/angularAdapter';
import type { FrameworkAdapter } from './frameworks/FrameworkAdapter';
import { reactAdapter } from './frameworks/reactAdapter';
import { svelteAdapter } from './frameworks/svelteAdapter';
import { vueAdapter } from './frameworks/vueAdapter';

const ADAPTERS: FrameworkAdapter[] = [reactAdapter, vueAdapter, svelteAdapter, angularAdapter];

const MARK = /^(.+):(\d+):(\d+)$/;

const framesOf = (element: Element): RawFrame[] => {
  for (const adapter of ADAPTERS) {
    const frames = adapter.collect(element);
    if (frames?.length) return frames;
  }
  return [];
};

export const collectFrames = (element: Element): RawFrame[] => {
  const frames = framesOf(element);
  const mark = MARK.exec(element.getAttribute('data-pickprompt-source') ?? '');
  if (!mark) return frames;
  const [, file, line, column] = mark;
  const location = { file, line: Number(line), column: Number(column) };
  return [{ component: frames[0]?.component, location }, ...frames].slice(0, 16);
};
