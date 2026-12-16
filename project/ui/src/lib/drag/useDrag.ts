import type { RefObject } from 'preact';
import { useLayoutEffect, useState } from 'preact/hooks';

import type { PanelPosition } from './PanelPosition';
import { startPanelDrag } from './startPanelDrag';

/** Lets a handle move a fixed box; the box goes back to its anchor when `resetKey` changes. */
export const useDrag = (box: RefObject<HTMLElement | null>, resetKey?: unknown) => {
  const [position, setPosition] = useState<PanelPosition>();

  useLayoutEffect(() => setPosition(undefined), [resetKey]);

  const onPointerDown = (event: PointerEvent) => box.current && startPanelDrag(event, box.current, setPosition);

  return { position, handle: { onPointerDown } };
};
