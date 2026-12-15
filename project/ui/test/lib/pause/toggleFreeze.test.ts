import { afterEach, describe, expect, it, vi } from 'vitest';

import { toggleFreeze } from '../../../src/lib/pause/toggleFreeze';

const fakeAnimation = (target: Node, playState = 'running') =>
  ({ playState, effect: { target }, pause: vi.fn(), play: vi.fn() }) as unknown as Animation;

afterEach(() => {
  document.adoptedStyleSheets = [];
  document.body.innerHTML = '';
  Reflect.deleteProperty(document, 'getAnimations');
});

const stub = (animations: Animation[]) => {
  document.getAnimations = () => animations;
};

describe('toggleFreeze', () => {
  it('pausa las animaciones de la página y las reanuda después', () => {
    const [running] = [fakeAnimation(document.body)];
    stub([running]);
    expect(toggleFreeze(document)).toBe(true);
    expect(running.pause).toHaveBeenCalled();
    expect(toggleFreeze(document)).toBe(false);
    expect(running.play).toHaveBeenCalled();
  });

  it('mientras está en pausa una hoja detiene las animaciones nuevas', () => {
    stub([]);
    toggleFreeze(document);
    expect(document.adoptedStyleSheets).toHaveLength(1);
    toggleFreeze(document);
    expect(document.adoptedStyleSheets).toHaveLength(0);
  });

  it('no toca las animaciones del panel ni las que ya estaban detenidas', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = host.attachShadow({ mode: 'open' }).appendChild(document.createElement('i'));
    const inPanel = fakeAnimation(inner);
    const idle = fakeAnimation(document.body, 'paused');
    stub([inPanel, idle]);
    toggleFreeze(document);
    toggleFreeze(document);
    expect(inPanel.pause).not.toHaveBeenCalled();
    expect(idle.play).not.toHaveBeenCalled();
  });
});
