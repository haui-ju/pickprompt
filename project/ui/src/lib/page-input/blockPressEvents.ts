const EVENTS = [
  'pointerdown',
  'mousedown',
  'touchstart',
  'pointerup',
  'mouseup',
  'touchend',
  'click',
  'dblclick',
  'contextmenu',
  'pointermove',
  'mousemove',
  'pointerover',
  'pointerout',
  'mouseover',
  'mouseout',
];
const PREVENTED = new Set(['pointerdown', 'mousedown', 'dblclick', 'contextmenu']);

/** Keeps the page from reacting to presses, clicks and hovers made outside the overlay; listeners registered earlier still run. */
export const blockPressEvents = (view: Window, host: Element) => {
  const block = (event: Event) => {
    if (event.composedPath().includes(host)) return;
    event.stopImmediatePropagation();
    if (PREVENTED.has(event.type)) event.preventDefault();
  };
  EVENTS.forEach(type => view.addEventListener(type, block, true));
  return () => EVENTS.forEach(type => view.removeEventListener(type, block, true));
};
