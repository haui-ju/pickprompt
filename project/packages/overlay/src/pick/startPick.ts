export const startPick = (doc: Document, host: Element, onPick: (element: Element) => void) => {
  const onClick = (event: MouseEvent) => {
    if (event.composedPath().includes(host)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    stop();
    onPick(event.target as Element);
  };
  const stop = () => doc.removeEventListener('click', onClick, true);
  doc.addEventListener('click', onClick, true);
  return stop;
};
