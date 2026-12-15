const HOST_STYLE =
  'position:fixed;inset:auto;margin:0;border:0;padding:0;width:0;height:0;overflow:visible;background:none;color:inherit';

/** Keeps the panel in the browser's top layer, above any z-index of the page, and inside the open modal `<dialog>`, since everything outside it is inert. */
export const keepOnTop = (host: HTMLElement) => {
  const raise = () => {
    host.togglePopover?.(false);
    host.togglePopover?.(true);
  };
  const place = () => {
    const target = [...document.querySelectorAll('dialog:modal')].at(-1) ?? document.body;
    if (host.parentElement === target) return false;
    target.append(host);
    raise();
    return true;
  };
  const onToggle = (event: Event) => {
    const source = event.target as Element;
    if (source === host || place()) return;
    if (source.matches(':popover-open')) raise();
  };
  host.popover = 'manual';
  host.style.cssText = HOST_STYLE;
  document.addEventListener('toggle', onToggle, true);
  document.addEventListener('pointerdown', place, true);
  if (!place()) raise();
};
