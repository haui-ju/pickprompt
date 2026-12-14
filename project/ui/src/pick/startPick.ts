import { matchShortcut } from '../shortcuts/matchShortcut';
import { blockPressEvents } from './blockPressEvents';
import { createLayers, type Point } from './createLayers';
import { releaseButtonFocus } from './releaseButtonFocus';

export interface PickHandlers {
  hover?: (element?: Element, aside?: Element[]) => void;
  cancel?: () => void;
  through?: string;
}

export const startPick = (
  doc: Document,
  host: Element,
  onPick: (element: Element) => void,
  { hover, cancel, through }: PickHandlers = {},
) => {
  const view = doc.defaultView!;
  const layers = createLayers(doc, host);
  let frame = 0;
  let point: Point = { x: 0, y: 0 };
  let pointed: Element | undefined;
  let current: Element | undefined;

  const update = () => {
    current = layers.resolve(point, pointed);
    hover?.(current, layers.aside());
  };
  const onMove = (event: Event) => {
    const { clientX, clientY } = event as MouseEvent;
    point = { x: clientX, y: clientY };
    pointed = event.composedPath().includes(host) ? undefined : (event.target as Element);
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  };
  const onClick = (event: MouseEvent) => {
    if (event.composedPath().includes(host)) return;
    if (event.type === 'pointerup' && !(event.target as Element).matches?.(':disabled, :disabled *')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const target = layers.resolve({ x: event.clientX, y: event.clientY }, event.target as Element);
    stop();
    onPick(target ?? (event.target as Element));
  };
  const onKey = (event: KeyboardEvent) => {
    releaseButtonFocus(doc, host);
    if (event.key === 'Escape') {
      stop();
      return cancel?.();
    }
    if (!through || !matchShortcut(event, through)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!current) return;
    layers.peel(point, current);
    update();
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    doc.removeEventListener('pointermove', onMove, true);
    view.removeEventListener('click', onClick, true);
    view.removeEventListener('pointerup', onClick, true);
    unblock();
    doc.removeEventListener('keydown', onKey, true);
    hover?.();
  };

  if (hover) doc.addEventListener('pointermove', onMove, { capture: true, passive: true });
  view.addEventListener('click', onClick, true);
  view.addEventListener('pointerup', onClick, true);
  const unblock = blockPressEvents(view, host);
  doc.addEventListener('keydown', onKey, true);
  return stop;
};
