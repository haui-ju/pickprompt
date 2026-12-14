import type { Rect } from '../../components/Highlight';

const GAP = 8;
const EDGE = 16;
const MIN_HEIGHT = 320;
const MAX_HEIGHT = 720;

const limit = (available: number) => `${Math.min(available, MAX_HEIGHT)}px`;

export const placeNear = (
  rect: Rect,
  viewport: { width: number; height: number },
  preferred = 460,
  minHeight = MIN_HEIGHT,
) => {
  const width = Math.min(preferred, viewport.width - EDGE * 2);
  const left = Math.max(EDGE, Math.min(rect.left, viewport.width - width - EDGE));
  const box = { left: `${left}px`, width: `${width}px` };
  const below = viewport.height - rect.top - rect.height - GAP - EDGE;
  const above = rect.top - GAP - EDGE;
  if (below >= minHeight) return { ...box, top: `${rect.top + rect.height + GAP}px`, maxHeight: limit(below) };
  if (above >= minHeight) return { ...box, bottom: `${viewport.height - rect.top + GAP}px`, maxHeight: limit(above) };
  return { ...box, top: `${EDGE}px`, maxHeight: limit(viewport.height - EDGE * 2) };
};
