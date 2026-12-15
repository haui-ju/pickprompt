/** Tells whether a key press was made inside one of pickprompt's own dialogs, not the page's. */
export const isInOwnDialog = (event: Event) =>
  (event.target as Element).hasAttribute?.('data-pickprompt') &&
  event.composedPath().some(node => (node as Element).getAttribute?.('role') === 'dialog');
