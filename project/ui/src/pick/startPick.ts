import { blockPressEvents } from './blockPressEvents';

export interface PickHandlers {
  hover?: (element?: Element) => void;
  cancel?: () => void;
}

export const startPick = (
  doc: Document,
  host: Element,
  onPick: (element: Element) => void,
  { hover, cancel }: PickHandlers = {},
) => {
  const view = doc.defaultView!;
  const unblock = blockPressEvents(view, host);
  let frame = 0;
  let pointed: Element | undefined;

  const onMove = (event: Event) => {
    pointed = event.composedPath().includes(host) ? undefined : (event.target as Element);
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      hover?.(pointed);
    });
  };
  const onClick = (event: MouseEvent) => {
    if (event.composedPath().includes(host)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    stop();
    onPick(event.target as Element);
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    stop();
    cancel?.();
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    doc.removeEventListener('pointermove', onMove, true);
    view.removeEventListener('click', onClick, true);
    unblock();
    doc.removeEventListener('keydown', onKey, true);
    hover?.();
  };

  if (hover) doc.addEventListener('pointermove', onMove, { capture: true, passive: true });
  view.addEventListener('click', onClick, true);
  doc.addEventListener('keydown', onKey, true);
  return stop;
};
