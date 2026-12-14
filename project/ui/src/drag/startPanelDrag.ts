export interface PanelPosition {
  left: number;
  top: number;
}

const EDGE = 8;

/** Moves a fixed panel with the pointer, keeping it inside the window, and reports each new position. */
export const startPanelDrag = (start: PointerEvent, box: HTMLElement, onMove: (position: PanelPosition) => void) => {
  const handle = start.currentTarget as HTMLElement;
  const { left, top, width, height } = box.getBoundingClientRect();
  start.preventDefault();
  handle.setPointerCapture?.(start.pointerId);
  handle.onpointermove = event => {
    const x = left + event.clientX - start.clientX;
    const y = top + event.clientY - start.clientY;
    onMove({
      left: Math.max(EDGE, Math.min(x, innerWidth - width - EDGE)),
      top: Math.max(EDGE, Math.min(y, innerHeight - height - EDGE)),
    });
  };
  handle.onpointerup = () => (handle.onpointermove = null);
};

export const toPanelStyle = ({ left, top }: PanelPosition) => ({
  left: `${left}px`,
  top: `${top}px`,
  right: 'auto',
  bottom: 'auto',
});
