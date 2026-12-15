const MODAL_SELECTOR = '[aria-modal="true"], dialog[open]';

/** Moves the panel into the topmost open modal of the page while the user works in it, so focus traps and blocked-page rules do not treat it as outside. */
export const dockInModal = (host: HTMLElement) => {
  const returnToBody = (event: Event) => {
    if (event.composedPath().includes(host)) return;
    document.removeEventListener('pointerdown', returnToBody, true);
    document.body.append(host);
  };

  host.addEventListener(
    'pointerdown',
    () => {
      const modal = [...document.querySelectorAll(MODAL_SELECTOR)].filter(candidate => !host.contains(candidate)).at(-1);
      if (!modal || modal.contains(host)) return;
      modal.append(host);
      document.addEventListener('pointerdown', returnToBody, true);
    },
    true,
  );
};
