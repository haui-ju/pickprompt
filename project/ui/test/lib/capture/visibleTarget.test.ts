import { beforeEach, describe, expect, it } from 'vitest';

import { visibleTarget } from '../../../src/lib/capture/visibleTarget';

beforeEach(() => {
  document.body.innerHTML = `
    <section id="card"><img id="cover" src="x.png" /><button id="overlay" style="background: transparent"></button></section>
    <section id="text"><button id="label">Guardar</button></section>
    <section id="painted"><button id="tinted" style="background: red"></button></section>
    <button id="alone" style="background: transparent"></button>`;
});

const target = (id: string) => visibleTarget(document.getElementById(id)!).id;

describe('visibleTarget', () => {
  it('sube de un elemento vacío y transparente al ancestro que tiene contenido', () => {
    expect(target('overlay')).toBe('card');
  });

  it('conserva un elemento con texto', () => {
    expect(target('label')).toBe('label');
  });

  it('conserva un elemento con fondo propio', () => {
    expect(target('tinted')).toBe('tinted');
  });

  it('no sale del body', () => {
    expect(target('alone')).toBe('alone');
  });
});
