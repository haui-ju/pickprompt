import type { Position } from '@pickprompt/common/rawFrameSchema';

export interface PositionTranslator {
  name: string;
  accepts: (url: string) => boolean;
  translate: (position: Position, component?: string) => Promise<Position | undefined>;
}
