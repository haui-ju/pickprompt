export const releaseButtonFocus = (doc: Document, host: Element) => {
  const active = doc.activeElement === host ? host.shadowRoot?.activeElement : doc.activeElement;
  if (active?.matches('button, a')) (active as HTMLElement).blur();
};
