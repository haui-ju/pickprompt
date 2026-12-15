import type { RefObject } from 'preact';

import { type PanelPosition, startPanelDrag } from '../../lib/drag';
import { Icon } from '../Icon';
import dragGripCss from './DragGrip.css';
import { registerStyles } from '../../lib/styles';

registerStyles(dragGripCss);

interface DragGripProps {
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
