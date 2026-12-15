import { afterEach, describe, expect, it, vi } from 'vitest';

import { startArea } from '../../../src/lib/selection/startArea';

const press = (type: string, target: Element, x: number, y: number) =>
  target.dispatchEvent(
    new MouseEvent(type, { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y }),
  );

const stops: Array<() => void> = [];

afterEach(() => {
  stops.splice(0).forEach(stop => stop());
  document.body.innerHTML = '';
});

const setup = () => {
  document.body.innerHTML = '<div id="host"></div><button id="target">Ok</button>';
  const handlers = { draw: vi.fn(), done: vi.fn(), cancel: vi.fn() };
  const host = document.getElementById('host')!;
  const target = document.getElementById('target')!;
  stops.push(startArea(document, host, handlers));
  return { ...handlers, host, target };
};

describe('startArea', () => {
  it('informa el rectángulo mientras se arrastra y al soltar entrega la descripción', () => {
    const { draw, done, target } = setup();
    press('pointerdown', target, 10, 20);
    press('pointermove', target, 110, 70);
    const box = draw.mock.calls.at(-1)![0];
    expect(box.getBoundingClientRect()).toMatchObject({ x: 10, y: 20, width: 100, height: 50 });
    press('pointerup', target, 110, 70);
    expect(done).toHaveBeenCalledWith(
      expect.objectContaining({ selection: expect.objectContaining({ kind: 'area', width: 100, height: 50 }) }),
    );
  });

  it('soltar sin arrastrar no entrega nada y el modo sigue activo', () => {
    const { draw, done, target } = setup();
    press('pointerdown', target, 10, 20);
    press('pointerup', target, 11, 21);
    expect(done).not.toHaveBeenCalled();
    expect(draw).toHaveBeenLastCalledWith(undefined);
    press('pointerdown', target, 10, 20);
    press('pointerup', target, 90, 90);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('el arrastre y el clic no llegan a la página', () => {
    const { target } = setup();
    const page = vi.fn();
    ['pointerdown', 'pointerup', 'mousedown', 'click'].forEach(type => document.addEventListener(type, page));
    press('pointerdown', target, 10, 20);
    press('mousedown', target, 10, 20);
    press('pointerup', target, 90, 90);
    press('click', target, 90, 90);
    expect(page).not.toHaveBeenCalled();
  });

  it('Esc termina el modo sin entregar nada', () => {
    const { cancel, done, target } = setup();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    press('pointerdown', target, 10, 20);
    press('pointerup', target, 90, 90);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(done).not.toHaveBeenCalled();
  });

  it('un arrastre que empieza en el panel no dibuja', () => {
    const { draw, host } = setup();
    press('pointerdown', host, 10, 20);
    press('pointermove', host, 90, 90);
    expect(draw).not.toHaveBeenCalled();
  });
});
