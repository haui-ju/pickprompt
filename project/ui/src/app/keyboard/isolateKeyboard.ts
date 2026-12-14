const KEY_EVENTS = ['keydown', 'keyup', 'keypress'] as const;

/** Keeps key presses made inside the overlay from reaching the page's own shortcuts. */
export const isolateKeyboard = (host: HTMLElement) => {
  KEY_EVENTS.forEach(type => host.addEventListener(type, event => event.stopPropagation()));
};
