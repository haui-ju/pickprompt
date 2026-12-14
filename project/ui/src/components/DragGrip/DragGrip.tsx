import type { RefObject } from 'preact';

import { startPanelDrag, type PanelPosition } from '../../drag/startPanelDrag';
import { Icon } from '../Icon';

export interface DragGripProps {
  box: RefObject<HTMLElement | null>;
  onMove: (position: PanelPosition) => void;
}

export const DragGrip = ({ box, onMove }: DragGripProps) => (
  <button
    type="button"
    class="drag-grip"
    aria-label="Mover"
    onPointerDown={event => box.current && startPanelDrag(event, box.current, onMove)}
  >
    <Icon name="grip" />
  </button>
);
