import { afterEach, describe, expect, it, vi } from 'vitest';

import { isolateFromPage } from '../../../src/lib/isolation/isolateFromPage';

const listeners: Array<() => void> = [];

const listen = (type: string, capture = false) => {
  const page = vi.fn();
  document.addEventListener(type, page, capture);
  listeners.push(() => document.removeEventListener(type, page, capture));
  return page;
};

const setup = () => {
  const host = document.createElement('div');
  const inner = document.createElement('input');
  const field = document.createElement('input');
  host.attachShadow({ mode: 'open' }).append(inner);
  document.body.append(field, host);
  isolateFromPage(host);
  return { host, inner, field };
};

const fire = (target: Element, event: Event) => {
  target.dispatchEvent(event);
  return event;
};

const bubbling = { bubbles: true, composed: true, cancelable: true };

describe('isolateFromPage', () => {
  afterEach(() => {
    listeners.splice(0).forEach(remove => remove());
    document.body.innerHTML = '';
  });

  it.each(['keydown', 'keyup', 'keypress', 'pointerdown', 'mousedown', 'click', 'wheel'])(
    'no deja que %s del panel llegue a la página',
    type => {
      const { inner } = setup();
      const page = listen(type);
      fire(inner, new Event(type, bubbling));
      expect(page).not.toHaveBeenCalled();
    },
  );

  it('no afecta a lo que pasa fuera del panel', () => {
    const { field } = setup();
    const page = listen('pointerdown');
    fire(field, new Event('pointerdown', bubbling));
    expect(page).toHaveBeenCalledTimes(1);
  });

  it('oculta a la página que el foco entra en el panel', () => {
    const { inner, field } = setup();
    const page = listen('focusin', true);
    fire(inner, new FocusEvent('focusin', bubbling));
    expect(page).not.toHaveBeenCalled();
    fire(field, new FocusEvent('focusin', bubbling));
    expect(page).toHaveBeenCalledTimes(1);
  });

  it('oculta a la página que un campo suyo pierde el foco hacia el panel', () => {
    const { host, field } = setup();
    const page = listen('focusout', true);
    fire(field, new FocusEvent('focusout', { ...bubbling, relatedTarget: host }));
    expect(page).not.toHaveBeenCalled();
    fire(field, new FocusEvent('focusout', bubbling));
    expect(page).toHaveBeenCalledTimes(1);
  });

  it('marca como atendido el Escape pulsado en el panel', () => {
    const { inner, field } = setup();
    expect(fire(inner, new KeyboardEvent('keydown', { ...bubbling, key: 'Escape' })).defaultPrevented).toBe(true);
    expect(fire(field, new KeyboardEvent('keydown', { ...bubbling, key: 'Escape' })).defaultPrevented).toBe(false);
  });
});
