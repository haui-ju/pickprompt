import { matchShortcut } from '../shortcuts/matchShortcut';
import { blockPressEvents } from './blockPressEvents';
import { consumeEscape } from './consumeEscape';
import { createLayers, type Point } from './createLayers';
import { releaseButtonFocus } from './releaseButtonFocus';
import { swallowNextClick } from './swallowNextClick';
import type { Found } from '../selection/Found';

const DRAG_DISTANCE = 6;

export interface PickHandlers {
  hover?: (element?: Element, aside?: Element[]) => void;
  cancel?: () => void;
  through?: string;
  drag?: (start: Point, end: Point) => Promise<Found | undefined>;
}

export const startPick = (
  doc: Document,
  host: Element,
  onPick: (element: Element, found?: Found) => void,
  { hover, cancel, through, drag }: PickHandlers = {},
) => {
  const view = doc.defaultView!;
  const layers = createLayers(doc, host);
  let frame = 0;
  let point: Point = { x: 0, y: 0 };
  let pointed: Element | undefined;
  let current: Element | undefined;
  let origin: Point | undefined;
  let dragged = false;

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
  const finishDrag = (end: Point, found?: Found) => {
    stop();
    if (dragged) swallowNextClick(view);
    dragged = false;
    if (found) return onPick(found.element, found);
    const under = doc.elementFromPoint(end.x, end.y);
    if (under) onPick(layers.resolve(end, under) ?? under);
  };
  const onPress = (event: PointerEvent) => {
    origin = event.composedPath().includes(host) ? undefined : { x: event.clientX, y: event.clientY };
    dragged = false;
  };
  const onRelease = (event: PointerEvent) => {
    const end = { x: event.clientX, y: event.clientY };
    if (!drag || !origin || Math.hypot(end.x - origin.x, end.y - origin.y) < DRAG_DISTANCE) return;
    dragged = true;
    void drag(origin, end).then(found => finishDrag(end, found));
    origin = undefined;
  };
  const onClick = (event: MouseEvent) => {
    if (event.composedPath().includes(host)) return;
    if (dragged && event.type === 'click') {
      dragged = false;
      event.preventDefault();
      return void event.stopImmediatePropagation();
    }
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
      consumeEscape(event, host);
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
    view.removeEventListener('pointermove', onMove, true);
    view.removeEventListener('click', onClick, true);
    view.removeEventListener('pointerup', onClick, true);
    view.removeEventListener('pointerdown', onPress, true);
    view.removeEventListener('pointerup', onRelease, true);
    unblock();
    view.removeEventListener('keydown', onKey, true);
    hover?.();
  };

  if (hover) view.addEventListener('pointermove', onMove, { capture: true, passive: true });
  view.addEventListener('pointerdown', onPress, true);
  view.addEventListener('pointerup', onRelease, true);
  view.addEventListener('click', onClick, true);
  view.addEventListener('pointerup', onClick, true);
  const unblock = blockPressEvents(view, host);
  view.addEventListener('keydown', onKey, true);
  return stop;
};
