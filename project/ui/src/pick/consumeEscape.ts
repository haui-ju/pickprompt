/** Takes an Escape used to cancel a pick, so the page's dialogs do not close with it. */
export const consumeEscape = (event: Event, host: Element) => {
  event.preventDefault();
  if (!event.composedPath().includes(host)) event.stopImmediatePropagation();
};
