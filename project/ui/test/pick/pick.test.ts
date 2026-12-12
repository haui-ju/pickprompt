import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildSelector } from '../../src/pick/buildSelector';
import { startPick } from '../../src/pick/startPick';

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

  it('ignora los clics sobre el propio overlay', () => {
    const { host } = setup();
    const onPick = vi.fn();
    start(host, onPick);
    host.click();
    expect(onPick).not.toHaveBeenCalled();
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
