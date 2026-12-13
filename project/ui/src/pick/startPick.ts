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
    doc.removeEventListener('click', onClick, true);
    doc.removeEventListener('keydown', onKey, true);
    hover?.();
  };

  if (hover) doc.addEventListener('pointermove', onMove, { capture: true, passive: true });
  doc.addEventListener('click', onClick, true);
  doc.addEventListener('keydown', onKey, true);
  return stop;
};
