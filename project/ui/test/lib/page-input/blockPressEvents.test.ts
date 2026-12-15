import { afterEach, describe, expect, it, vi } from 'vitest';

import { blockPressEvents } from '../../../src/lib/page-input/blockPressEvents';

let release: (() => void) | undefined;

const setup = () => {
  document.body.innerHTML = '<div id="host"><button id="inside">dentro</button></div><button id="page">página</button>';
  const host = document.getElementById('host')!;
  release = blockPressEvents(window, host);
  return { host, inside: document.getElementById('inside')!, page: document.getElementById('page')! };
};

afterEach(() => release?.());

describe('blockPressEvents', () => {
  it.each(['click', 'mousedown', 'mousemove', 'mouseover', 'pointerover', 'contextmenu'])(
    'la página no recibe %s hecho fuera del panel',
    type => {
      const { page } = setup();
      const listener = vi.fn();
      page.addEventListener(type, listener);
      page.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));
      expect(listener).not.toHaveBeenCalled();
    },
  );

  it('el panel sigue recibiendo sus eventos', () => {
    const { inside } = setup();
    const listener = vi.fn();
    inside.addEventListener('click', listener);
    inside.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('al soltar el bloqueo la página vuelve a recibir eventos', () => {
    const { page } = setup();
    release?.();
    const listener = vi.fn();
    page.addEventListener('click', listener);
    page.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
