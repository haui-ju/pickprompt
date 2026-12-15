import { afterEach, describe, expect, it } from 'vitest';

import { readArea } from '../../../src/lib/selection/readArea';

const place = (element: Element, left: number, top: number, width: number, height: number) => {
  element.getBoundingClientRect = () => new DOMRect(left, top, width, height);
};

const box = { isConnected: true, getBoundingClientRect: () => new DOMRect() };

afterEach(() => {
  document.body.innerHTML = '';
});

describe('readArea', () => {
  const setup = () => {
    document.body.innerHTML =
      '<div id="host"></div><main><p id="one">uno</p><p id="two">dos<b>x</b></p><p id="far">lejos</p></main>';
    const find = (selector: string) => document.querySelector(selector)!;
    place(find('main'), 0, 0, 500, 500);
    place(find('#one'), 10, 10, 100, 20);
    place(find('#two'), 10, 40, 100, 20);
    place(find('b'), 20, 40, 10, 20);
    place(find('#far'), 10, 300, 100, 20);
    return { find, host: find('#host') };
  };

  it('describe las medidas y el contenedor más pequeño que envuelve el área', () => {
    const { find, host } = setup();
    const found = readArea(document, host, new DOMRect(5, 5, 200, 60), box);
    expect(found.element).toBe(find('main'));
    expect(found.selection).toMatchObject({ kind: 'area', width: 200, height: 60 });
  });

  it('lista solo los elementos exteriores que cruza, sin los lejanos ni sus hijos', () => {
    const { host } = setup();
    const found = readArea(document, host, new DOMRect(5, 5, 200, 60), box);
    expect(found.selection).toMatchObject({ elements: ['#one', '#two'] });
  });

  it('cuando un elemento envuelve el área entera ese es el contenedor', () => {
    const { find, host } = setup();
    const found = readArea(document, host, new DOMRect(15, 12, 50, 10), box);
    expect(found.element).toBe(find('#one'));
    expect(found.selection).toMatchObject({ elements: [] });
  });

  it('un área sobre una zona vacía usa el cuerpo y no cuenta nada', () => {
    document.body.innerHTML = '<div id="host"></div>';
    const found = readArea(document, document.getElementById('host')!, new DOMRect(0, 0, 10, 10), box);
    expect(found.element).toBe(document.body);
  });

  it('no incluye lo que vive dentro del panel', () => {
    const { host } = setup();
    host.innerHTML = '<i id="inner"></i>';
    place(host.firstElementChild!, 10, 10, 50, 20);
    const found = readArea(document, host, new DOMRect(5, 5, 200, 60), box);
    expect(JSON.stringify(found.selection)).not.toContain('inner');
  });

  it('limita la cantidad de elementos', () => {
    document.body.innerHTML = `<div id="host"></div><main>${'<p></p>'.repeat(15)}</main>`;
    document.querySelectorAll('p').forEach(item => place(item, 0, 0, 10, 10));
    place(document.querySelector('main')!, 0, 0, 100, 100);
    const found = readArea(document, document.getElementById('host')!, new DOMRect(0, 0, 20, 20), box);
    expect(found.selection.kind === 'area' && found.selection.elements).toHaveLength(10);
  });
});
