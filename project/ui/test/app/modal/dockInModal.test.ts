import { afterEach, describe, expect, it } from 'vitest';

import { dockInModal } from '../../../src/app/modal/dockInModal';

const press = (target: Element) => target.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));

const setup = (modalMarkup = '<div aria-modal="true" id="modal"></div>') => {
  document.body.innerHTML = `${modalMarkup}<main id="page"></main>`;
  const host = document.createElement('div');
  document.body.append(host);
  dockInModal(host);
  return host;
};

describe('dockInModal', () => {
  afterEach(() => void (document.body.innerHTML = ''));

  it('entra en el modal abierto al pulsar el panel', () => {
    const host = setup();
    press(host);
    expect(document.getElementById('modal')!.contains(host)).toBe(true);
  });

  it('entra en el último modal cuando hay varios', () => {
    const host = setup('<div aria-modal="true" id="first"></div><dialog open id="second"></dialog>');
    press(host);
    expect(document.getElementById('second')!.contains(host)).toBe(true);
  });

  it('vuelve a body al pulsar fuera del panel', () => {
    const host = setup();
    press(host);
    press(document.getElementById('page')!);
    expect(host.parentElement).toBe(document.body);
  });

  it('se queda en el modal al pulsar dentro del panel', () => {
    const host = setup();
    press(host);
    press(host);
    expect(document.getElementById('modal')!.contains(host)).toBe(true);
  });

  it('no se mueve sin modal', () => {
    const host = setup('');
    press(host);
    expect(host.parentElement).toBe(document.body);
  });
});
