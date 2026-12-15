import { blockPressEvents } from '../pick/blockPressEvents';
import { consumeEscape } from '../pick/consumeEscape';
import type { Point } from '../pick/createLayers';
import type { Measurable } from '../pick/rectOf';
import { releaseButtonFocus } from '../pick/releaseButtonFocus';
import { swallowNextClick } from '../pick/swallowNextClick';
import type { Found } from './Found';
import { readArea } from './readArea';

const MIN_SIZE = 4;

export interface AreaHandlers {
  draw: (box?: Measurable) => void;
  done: (found: Found) => void;
  cancel: () => void;
}

const pageBox = (view: Window, from: Point, to: Point) => {
  const left = Math.min(from.x, to.x) + view.scrollX;
  const top = Math.min(from.y, to.y) + view.scrollY;
  const width = Math.abs(to.x - from.x);
  const height = Math.abs(to.y - from.y);
  return {
    isConnected: true,
    getBoundingClientRect: () => new DOMRect(left - view.scrollX, top - view.scrollY, width, height),
  };
};

/** Lets the user drag a rectangle over the page; reports it while drawing and its description when released. */
export const startArea = (doc: Document, host: Element, { draw, done, cancel }: AreaHandlers) => {
  const view = doc.defaultView!;
  let origin: Point | undefined;

  const outside = (event: Event) => !event.composedPath().includes(host);
  const pointOf = (event: PointerEvent) => ({ x: event.clientX, y: event.clientY });
  const onPress = (event: PointerEvent) => {
    if (outside(event)) origin = pointOf(event);
  };
  const onMove = (event: PointerEvent) => {
    if (origin) draw(pageBox(view, origin, pointOf(event)));
  };
  const onRelease = (event: PointerEvent) => {
    if (!origin) return;
    const box = pageBox(view, origin, pointOf(event));
    const area = box.getBoundingClientRect();
    origin = undefined;
    event.stopImmediatePropagation();
    if (area.width < MIN_SIZE || area.height < MIN_SIZE) return draw(undefined);
    stop();
    swallowNextClick(view);
    done(readArea(doc, host, area, box));
  };
  const onClick = (event: MouseEvent) => {
    if (!outside(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  const onKey = (event: KeyboardEvent) => {
    releaseButtonFocus(doc, host);
    if (event.key !== 'Escape') return;
    consumeEscape(event, host);
    stop();
    cancel();
  };
  const stop = () => {
    view.removeEventListener('pointerdown', onPress, true);
    view.removeEventListener('pointermove', onMove, true);
    view.removeEventListener('pointerup', onRelease, true);
    view.removeEventListener('click', onClick, true);
    view.removeEventListener('keydown', onKey, true);
    unblock();
  };

  view.addEventListener('pointerdown', onPress, true);
  view.addEventListener('pointermove', onMove, true);
  view.addEventListener('pointerup', onRelease, true);
  view.addEventListener('click', onClick, true);
  view.addEventListener('keydown', onKey, true);
  const unblock = blockPressEvents(view, host);
  return stop;
};
