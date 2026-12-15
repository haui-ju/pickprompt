import type { PanelPosition } from './PanelPosition';

export const toPanelStyle = ({ left, top }: PanelPosition) => ({
  left: `${left}px`,
  top: `${top}px`,
  right: 'auto',
  bottom: 'auto',
});
