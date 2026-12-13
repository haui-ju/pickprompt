import type { InsertPosition } from '@pickprompt/common/insertPositions';

import type { Rect } from '../../components/Highlight';

const GAP = 4;
const THICKNESS = 18;

export const slotRect = ({ top, left, width, height }: Rect, position: InsertPosition): Rect => {
  const slots: Record<InsertPosition, Rect> = {
    top: { left, top: top - THICKNESS - GAP, width, height: THICKNESS },
    bottom: { left, top: top + height + GAP, width, height: THICKNESS },
    left: { left: left - THICKNESS - GAP, top, width: THICKNESS, height },
    right: { left: left + width + GAP, top, width: THICKNESS, height },
    center: { left: left + width / 4, top: top + height / 2 - THICKNESS / 2, width: width / 2, height: THICKNESS },
  };
  return slots[position];
};
