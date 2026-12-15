import { stopAtHost } from './stopAtHost';

const BUBBLING_EVENTS = [
  'keydown',
  'keyup',
  'keypress',
  'pointerdown',
  'mousedown',
  'pointerup',
  'mouseup',
  'click',
  'dblclick',
  'contextmenu',
  'touchstart',
  'touchend',
  'touchmove',
  'wheel',
];

/** Keeps what happens inside the overlay from reaching the page, so its dialogs, popovers, focus traps and scroll locks do not treat it as outside. */
export const isolateFromPage = (host: HTMLElement) => {
  const view = host.ownerDocument.defaultView!;
  const inside = (event: Event) => event.composedPath().includes(host);
  const hideFocus = (event: FocusEvent) => {
    if (inside(event) || (event.type === 'focusout' && event.relatedTarget === host)) event.stopImmediatePropagation();
  };
  const claimEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && inside(event)) event.preventDefault();
  };
  stopAtHost(host, BUBBLING_EVENTS);
  view.addEventListener('focusin', hideFocus, true);
  view.addEventListener('focusout', hideFocus, true);
  view.addEventListener('keydown', claimEscape, true);
};
