const EVENTS = ['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend', 'dblclick'];
const PREVENTED = new Set(['pointerdown', 'mousedown', 'dblclick']);

export const blockPressEvents = (view: Window, host: Element) => {
  const block = (event: Event) => {
    if (event.composedPath().includes(host)) return;
    event.stopImmediatePropagation();
    if (PREVENTED.has(event.type)) event.preventDefault();
  };
  EVENTS.forEach(type => view.addEventListener(type, block, true));
  return () => EVENTS.forEach(type => view.removeEventListener(type, block, true));
};
