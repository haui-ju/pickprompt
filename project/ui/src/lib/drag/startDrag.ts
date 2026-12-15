import { savePosition } from './savePosition';
import { toStyle } from './toStyle';

export const startDrag = (start: PointerEvent, box: HTMLElement) => {
  const handle = start.currentTarget as HTMLElement;
  const { x, width, bottom } = box.getBoundingClientRect();
  start.preventDefault();
  handle.setPointerCapture?.(start.pointerId);
  handle.onpointermove = event => {
    const position = {
      x: x + width / 2 + event.clientX - start.clientX,
      bottom: innerHeight - bottom - event.clientY + start.clientY,
    };
    Object.assign(box.style, toStyle(position, width));
    savePosition(position);
  };
  handle.onpointerup = () => (handle.onpointermove = null);
};
