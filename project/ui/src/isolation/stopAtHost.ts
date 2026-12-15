const stop = (event: Event) => event.stopPropagation();

/** Keeps the given events, once inside `host`, from bubbling into the page. */
export const stopAtHost = (host: HTMLElement, types: string[]) => {
  host.style.pointerEvents = 'auto';
  types.forEach(type => host.addEventListener(type, stop, { passive: true }));
};
