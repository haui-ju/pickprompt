import { h } from 'preact';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const loadMount = async () => {
  vi.resetModules();
  delete (globalThis as Record<symbol, unknown>)[Symbol.for('pickprompt.styles')];
  const { registerStyles } = await import('../../../src/lib/styles');
  const { mountInShadow } = await import('../../../src/components-app/common/mountInShadow');
  return { registerStyles, mountInShadow };
};

const shadow = () => document.querySelector('[data-pickprompt]')!.shadowRoot!;
const adoptedRules = () => shadow().adoptedStyleSheets.flatMap(sheet => [...sheet.cssRules].map(rule => rule.cssText));

beforeEach(() => {
  document.body.innerHTML = '<div data-pickprompt></div>';
  document.querySelector('[data-pickprompt]')!.attachShadow({ mode: 'open' });
});

describe('mountInShadow', () => {
  it('adopta los estilos que registraron los componentes antes de mostrar la vista', async () => {
    const { registerStyles, mountInShadow } = await loadMount();
    registerStyles('.dialog { color: red; }');
    mountInShadow(() => h('p', null, 'hola'));
    expect(adoptedRules()).toEqual(['.dialog { color: red; }']);
    expect(shadow().textContent).toBe('hola');
  });

  it('al abrirlo otra vez conserva los estilos y no los repite', async () => {
    const { registerStyles, mountInShadow } = await loadMount();
    registerStyles('.dialog { color: red; }');
    mountInShadow(close => h('button', { onClick: close }, 'cerrar'))();
    expect(shadow().textContent).toBe('');
    mountInShadow(() => h('p', null, 'otra vez'));
    expect(shadow().textContent).toBe('otra vez');
    expect(adoptedRules()).toEqual(['.dialog { color: red; }']);
  });
});
