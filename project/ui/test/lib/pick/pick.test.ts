import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildSelector } from '../../../src/lib/pick/buildSelector';
import { startPick } from '../../../src/lib/pick/startPick';

const stops: (() => void)[] = [];
const start = (host: Element, onPick: (element: Element) => void) => {
  const stop = startPick(document, host, onPick);
  stops.push(stop);
  return stop;
};

afterEach(() => {
  stops.splice(0).forEach(stop => stop());
  document.body.innerHTML = '';
});

describe('buildSelector', () => {
  it('usa el id cuando existe', () => {
    document.body.innerHTML = '<div><button id="save">x</button></div>';
    expect(buildSelector(document.getElementById('save')!)).toBe('#save');
  });

  it('arma la cadena desde un ancestro con id', () => {
    document.body.innerHTML = '<main id="app"><ul><li>a</li><li>b</li></ul></main>';
    expect(buildSelector(document.querySelectorAll('li')[1])).toBe('#app > ul > li:nth-child(2)');
  });

  it('arma la cadena desde body cuando no hay ids', () => {
    document.body.innerHTML = '<section><p>a</p><p>b</p></section>';
    expect(buildSelector(document.querySelectorAll('p')[0])).toBe('section > p:nth-child(1)');
  });

  it('el selector devuelto encuentra el mismo elemento', () => {
    document.body.innerHTML = '<div><p>a</p><div><span>b</span><span>c</span></div></div>';
    const target = document.querySelectorAll('span')[1];
    expect(document.querySelector(buildSelector(target))).toBe(target);
  });
});

describe('startPick', () => {
  const setup = () => {
    document.body.innerHTML = '<div id="host"></div><button id="app">app</button>';
    const appClick = vi.fn();
    document.getElementById('app')!.addEventListener('click', appClick);
    return { host: document.getElementById('host')!, button: document.getElementById('app')!, appClick };
  };

  it('selecciona el elemento y no ejecuta la acción original del clic', () => {
    const { host, button, appClick } = setup();
    const onPick = vi.fn();
    start(host, onPick);
    button.click();
    expect(onPick).toHaveBeenCalledWith(button);
    expect(appClick).not.toHaveBeenCalled();
  });

  it('deja de escuchar tras la primera selección', () => {
    const { host, button, appClick } = setup();
    start(host, () => {});
    button.click();
    button.click();
    expect(appClick).toHaveBeenCalledTimes(1);
  });

  it('no deja que la app reaccione a ningún evento de la pulsación', () => {
    const { host, button } = setup();
    const reached: string[] = [];
    const types = ['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend', 'click', 'dblclick'];
    const spy = (event: Event) => reached.push(event.type);
    types.forEach(type => {
      button.addEventListener(type, spy);
      document.addEventListener(type, spy, true);
    });
    start(host, () => {});
    types.forEach(type => button.dispatchEvent(new Event(type, { bubbles: true, cancelable: true })));
    types.forEach(type => document.removeEventListener(type, spy, true));
    expect(reached.filter(type => type !== 'dblclick')).toEqual([]);
  });

  it('ignora los clics sobre el propio overlay', () => {
    const { host } = setup();
    const onPick = vi.fn();
    start(host, onPick);
    host.click();
    expect(onPick).not.toHaveBeenCalled();
  });

  it('elige un elemento deshabilitado aunque el navegador no emita clic sobre él', () => {
    document.body.innerHTML = '<div id="host"></div><button id="off" disabled>x</button>';
    const onPick = vi.fn();
    start(document.getElementById('host')!, onPick);
    const off = document.getElementById('off')!;
    off.dispatchEvent(new Event('pointerup', { bubbles: true, cancelable: true }));
    expect(onPick).toHaveBeenCalledWith(off);
  });

  it('un pulsar y soltar normal no elige antes del clic', () => {
    const { host, button } = setup();
    const onPick = vi.fn();
    start(host, onPick);
    button.dispatchEvent(new Event('pointerup', { bubbles: true, cancelable: true }));
    expect(onPick).not.toHaveBeenCalled();
  });

  it('elige un elemento con pointer-events none dentro de lo que recibe el clic', () => {
    document.body.innerHTML =
      '<div id="host"></div><div id="card"><span id="ghost" style="pointer-events:none">x</span></div>';
    const ghost = document.getElementById('ghost')!;
    ghost.getBoundingClientRect = () => ({ left: 0, right: 100, top: 0, bottom: 20 }) as DOMRect;
    const onPick = vi.fn();
    start(document.getElementById('host')!, onPick);
    document
      .getElementById('card')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
    expect(onPick).toHaveBeenCalledWith(ghost);
  });

  it('la función devuelta cancela el Pick y los clics vuelven a la normalidad', () => {
    const { host, button, appClick } = setup();
    const onPick = vi.fn();
    start(host, onPick)();
    button.click();
    expect(onPick).not.toHaveBeenCalled();
    expect(appClick).toHaveBeenCalledTimes(1);
  });
});

describe('apuntar', () => {
  const frames: FrameRequestCallback[] = [];

  const setup = () => {
    document.body.innerHTML = '<div id="host"></div><p id="a">a</p><p id="b">b</p>';
    frames.length = 0;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => frames.push(callback));
    const hover = vi.fn();
    const cancel = vi.fn();
    const stop = startPick(document, document.getElementById('host')!, () => {}, { hover, cancel });
    stops.push(stop);
    const move = (id: string) =>
      document.getElementById(id)!.dispatchEvent(new Event('pointermove', { bubbles: true }));
    return { hover, cancel, move, stop };
  };

  afterEach(() => vi.restoreAllMocks());

  it('pide un solo cuadro por tanda de movimientos y avisa del último elemento', () => {
    const { hover, move } = setup();
    move('a');
    move('b');
    expect(frames).toHaveLength(1);
    frames[0](0);
    expect(hover).toHaveBeenCalledTimes(1);
    expect(hover).toHaveBeenCalledWith(document.getElementById('b'), []);
  });

  it('no resalta el propio overlay', () => {
    const { hover, move } = setup();
    move('host');
    frames[0](0);
    expect(hover).toHaveBeenCalledWith(undefined, []);
  });

  it('al pulsar una tecla suelta el foco de botones y enlaces, no de los campos', () => {
    setup();
    document.body.insertAdjacentHTML('beforeend', '<button id="btn">b</button><input id="text" />');
    const focusAndPress = (id: string) => {
      document.getElementById(id)!.focus();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' }));
      return document.activeElement?.id;
    };
    expect(focusAndPress('btn')).not.toBe('btn');
    expect(focusAndPress('text')).toBe('text');
  });

  it('Escape cancela y deja de escuchar', () => {
    const { cancel, move } = setup();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(cancel).toHaveBeenCalled();
    move('a');
    expect(frames).toHaveLength(0);
  });
});

describe('apartar capas', () => {
  const frames: FrameRequestCallback[] = [];

  const box = (left: number, top: number, right: number, bottom: number) => () =>
    ({ left, top, right, bottom, width: right - left, height: bottom - top }) as DOMRect;

  const setup = () => {
    document.body.innerHTML =
      '<div id="host"></div><div id="z"></div><div id="y"></div><div id="x"><b id="in">x</b></div>';
    const [x, y, z, inner] = ['x', 'y', 'z', 'in'].map(id => document.getElementById(id)!);
    [x, y, z].forEach(element => (element.getBoundingClientRect = box(0, 0, 100, 100)));
    document.elementsFromPoint = () => [inner, x, y, z, document.body, document.documentElement];
    frames.length = 0;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => frames.push(callback));
    const hover = vi.fn();
    const onPick = vi.fn();
    stops.push(startPick(document, document.getElementById('host')!, onPick, { hover, through: '0000Tab' }));
    const move = (clientX: number) => {
      x.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX, clientY: 50 }));
      frames.splice(0).forEach(frame => frame(0));
    };
    const tab = () => {
      const event = new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', cancelable: true });
      document.dispatchEvent(event);
      return event;
    };
    const shown = () => [hover.mock.lastCall![0].id, hover.mock.lastCall![1].length];
    return { x, y, z, hover, onPick, move, tab, shown };
  };

  afterEach(() => vi.restoreAllMocks());

  it('Tab baja hasta dos niveles y el tercero vuelve a lo normal', () => {
    const { move, tab, shown } = setup();
    move(50);
    expect(shown()).toEqual(['x', 0]);
    expect(tab().defaultPrevented).toBe(true);
    expect(shown()).toEqual(['y', 1]);
    tab();
    expect(shown()).toEqual(['z', 2]);
    tab();
    expect(shown()).toEqual(['x', 0]);
  });

  it('el clic elige lo que está resaltado, no lo que cubre', () => {
    const { x, y, onPick, move, tab } = setup();
    move(50);
    tab();
    x.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 50, clientY: 50 }));
    expect(onPick).toHaveBeenCalledWith(y);
  });

  it('salir del área de lo apartado vuelve a lo normal', () => {
    const { move, tab, shown } = setup();
    move(50);
    tab();
    move(500);
    expect(shown()).toEqual(['x', 0]);
  });

  it('sin nada debajo no queda ningún nivel apartado', () => {
    const { x, move, tab, shown } = setup();
    document.elementsFromPoint = () => [x, document.body, document.documentElement];
    move(50);
    tab();
    expect(shown()).toEqual(['x', 0]);
  });
});

describe('startPick: arrastre sobre un texto', () => {
  const press = (type: string, target: Element, x: number, y = 0) =>
    target.dispatchEvent(
      new MouseEvent(type, { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y }),
    );
  const drag = (target: Element, from: number, to: number) => {
    press('pointerdown', target, from);
    press('pointerup', target, to);
    return press('click', target, to);
  };
  const setup = () => {
    document.body.innerHTML = '<div id="host"></div><h1 id="title">Bienvenido a tu hotel</h1>';
    document.elementFromPoint = (() => document.getElementById('title')) as never;
    return { host: document.getElementById('host')!, title: document.getElementById('title')! };
  };
  const selection = {
    element: document.body,
    selection: { kind: 'text' as const, text: 'Bienvenido' },
    range: document.createRange(),
  };

  it('con texto entre los puntos hace el pick con la selección y no deja pasar el clic', async () => {
    const { host, title } = setup();
    const pageClick = vi.fn();
    document.addEventListener('click', pageClick);
    const onPick = vi.fn();
    const found = { ...selection, element: title };
    stops.push(startPick(document, host, onPick, { drag: () => Promise.resolve(found) }));
    drag(title, 0, 80);
    await vi.waitFor(() => expect(onPick).toHaveBeenCalledWith(title, found));
    document.removeEventListener('click', pageClick);
    expect(pageClick).not.toHaveBeenCalled();
  });

  it('sin texto entre los puntos hace el pick normal del elemento bajo el puntero', async () => {
    const { host, title } = setup();
    const onPick = vi.fn();
    stops.push(startPick(document, host, onPick, { drag: () => Promise.resolve(undefined) }));
    drag(title, 0, 80);
    await vi.waitFor(() => expect(onPick).toHaveBeenCalledWith(title));
  });

  it('un clic sin arrastre sigue siendo el pick del elemento y no consulta la selección', () => {
    const { host, title } = setup();
    const onPick = vi.fn();
    const read = vi.fn();
    stops.push(startPick(document, host, onPick, { drag: read }));
    drag(title, 10, 12);
    expect(onPick).toHaveBeenCalledWith(title);
    expect(read).not.toHaveBeenCalled();
  });

  it('un arrastre que empieza en el panel no se trata como selección', () => {
    const { host, title } = setup();
    const read = vi.fn();
    stops.push(startPick(document, host, vi.fn(), { drag: read }));
    press('pointerdown', host, 0);
    press('pointerup', title, 80);
    expect(read).not.toHaveBeenCalled();
  });
});
