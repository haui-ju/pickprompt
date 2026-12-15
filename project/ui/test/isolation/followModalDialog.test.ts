import { afterEach, describe, expect, it, vi } from 'vitest';

import { followModalDialog } from '../../src/isolation/followModalDialog';

const openModals = (...dialogs: Element[]) =>
  vi.spyOn(document, 'querySelectorAll').mockReturnValue(dialogs as unknown as NodeListOf<Element>);

const setup = () => {
  const dialog = document.body.appendChild(document.createElement('dialog'));
  const host = document.body.appendChild(document.createElement('div'));
  openModals();
  followModalDialog(host);
  return { dialog, host };
};

describe('followModalDialog', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('entra en el diálogo modal al abrirse y vuelve a body al cerrarse', () => {
    const { dialog, host } = setup();
    openModals(dialog);
    dialog.dispatchEvent(new Event('toggle'));
    expect(host.parentElement).toBe(dialog);
    openModals();
    dialog.dispatchEvent(new Event('toggle'));
    expect(host.parentElement).toBe(document.body);
  });

  it('vuelve con la siguiente pulsación si la app quita el diálogo sin cerrarlo', () => {
    const { dialog, host } = setup();
    openModals(dialog);
    dialog.dispatchEvent(new Event('toggle'));
    dialog.remove();
    openModals();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(host.parentElement).toBe(document.body);
  });
});
