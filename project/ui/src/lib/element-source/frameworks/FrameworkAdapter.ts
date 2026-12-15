import type { RawFrame } from '@pickprompt/common/rawFrameSchema';

export interface FrameworkAdapter {
  name: string;
  collect: (element: Element) => RawFrame[] | undefined;
}
