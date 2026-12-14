import { afterEach, describe, expect, it, vi } from 'vitest';

import { isolateKeyboard } from '../../../src/app/keyboard/isolateKeyboard';

describe('isolateKeyboard', () => {
  afterEach(() => void (document.body.innerHTML = ''));

  it.each(['keydown', 'keyup', 'keypress'])('no deja que %s llegue a la página', type => {
    const host = document.createElement('div');
    document.body.append(host);
    isolateKeyboard(host);
    const page = vi.fn();
    document.addEventListener(type, page);
    host.dispatchEvent(new KeyboardEvent(type, { key: 'ArrowRight', bubbles: true, composed: true }));
    document.removeEventListener(type, page);
    expect(page).not.toHaveBeenCalled();
  });

  it('no afecta a las teclas pulsadas fuera del panel', () => {
    const host = document.createElement('div');
    document.body.append(host);
    isolateKeyboard(host);
    const page = vi.fn();
    document.addEventListener('keydown', page);
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    document.removeEventListener('keydown', page);
    expect(page).toHaveBeenCalledTimes(1);
  });
});
