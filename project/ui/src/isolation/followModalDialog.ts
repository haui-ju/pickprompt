/** Keeps the panel inside the open modal `<dialog>`, since the browser makes everything outside it inert. */
export const followModalDialog = (host: HTMLElement) => {
  const place = () => {
    const target = [...document.querySelectorAll('dialog:modal')].at(-1) ?? document.body;
    if (host.parentElement !== target) target.append(host);
  };
  document.addEventListener('toggle', place, true);
  document.addEventListener('pointerdown', place, true);
  place();
};
