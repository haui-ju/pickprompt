const SWALLOW_MS = 50;

export const swallowNextClick = (view: Window) => {
  const swallow = (event: Event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  view.addEventListener('click', swallow, { capture: true, once: true });
  view.setTimeout(() => view.removeEventListener('click', swallow, true), SWALLOW_MS);
};
