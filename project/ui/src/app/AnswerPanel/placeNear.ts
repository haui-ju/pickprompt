import type { Rect } from '../../components/Highlight';

const WIDTH = 460;
const GAP = 8;
const EDGE = 16;
const MIN_HEIGHT = 320;

export const placeNear = (rect: Rect, viewport: { width: number; height: number }) => {
  const width = Math.min(WIDTH, viewport.width - EDGE * 2);
  const left = Math.max(EDGE, Math.min(rect.left, viewport.width - width - EDGE));
  const box = { left: `${left}px`, width: `${width}px` };
  const below = viewport.height - rect.top - rect.height - GAP - EDGE;
  const above = rect.top - GAP - EDGE;
  if (below >= MIN_HEIGHT) return { ...box, top: `${rect.top + rect.height + GAP}px`, maxHeight: `${below}px` };
  if (above >= MIN_HEIGHT) {
    return { ...box, bottom: `${viewport.height - rect.top + GAP}px`, maxHeight: `${above}px` };
  }
  return { ...box, top: `${EDGE}px`, maxHeight: `${viewport.height - EDGE * 2}px` };
};
