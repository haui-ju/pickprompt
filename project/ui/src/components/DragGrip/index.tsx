import { Icon } from '../Icon';
import dragGripCss from './DragGrip.css';
import { registerStyles } from '../../lib/styles';

registerStyles(dragGripCss);

interface DragGripProps {
  onPointerDown: (event: PointerEvent) => void;
}

export const DragGrip = ({ onPointerDown }: DragGripProps) => (
  <button type="button" class="drag-grip" aria-label="Mover" onPointerDown={onPointerDown}>
    <Icon name="grip" />
  </button>
);
