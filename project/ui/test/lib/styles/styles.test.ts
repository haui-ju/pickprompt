import { beforeEach, describe, expect, it, vi } from 'vitest';

const loadStyles = async () => {
  vi.resetModules();
  const sharedKey = Symbol.for('pickprompt.styles');
  delete (globalThis as Record<symbol, unknown>)[sharedKey];
  return import('../../../src/lib/styles');
};

const sheets: string[] = [];

class FakeSheet {
  replaceSync(css: string) {
    sheets.push(css);
  }
}

const shadowRoot = () => ({ adoptedStyleSheets: [] as unknown[] }) as unknown as ShadowRoot;

beforeEach(() => {
  sheets.length = 0;
  vi.stubGlobal('CSSStyleSheet', FakeSheet);
});

describe('lib/styles', () => {
  it('adopta primero lo indicado y después lo registrado, en orden', async () => {
    const { adoptStyles, registerStyles } = await loadStyles();
    registerStyles('.a{}');
    registerStyles('.b{}');
    adoptStyles(shadowRoot(), ['.tokens{}', '.base{}']);
    expect(sheets).toEqual(['.tokens{}.base{}.a{}.b{}']);
  });

  it('ignora lo vacío y lo ya registrado', async () => {
    const { adoptStyles, registerStyles } = await loadStyles();
    registerStyles('');
    registerStyles('.a{}');
    registerStyles('.a{}');
    adoptStyles(shadowRoot());
    expect(sheets).toEqual(['.a{}']);
  });

  it('no vuelve a adoptar lo que ya adoptó y añade lo nuevo', async () => {
    const { adoptStyles, registerStyles } = await loadStyles();
    const shadow = shadowRoot();
    registerStyles('.a{}');
    adoptStyles(shadow);
    adoptStyles(shadow);
    registerStyles('.b{}');
    adoptStyles(shadow);
    expect(sheets).toEqual(['.a{}', '.b{}']);
    expect(shadow.adoptedStyleSheets).toHaveLength(2);
  });

  it('comparte el registro entre dos copias del módulo, como dos bundles', async () => {
    const first = await loadStyles();
    first.registerStyles('.shared{}');
    vi.resetModules();
    const second = await import('../../../src/lib/styles');
    second.registerStyles('.shared{}');
    second.registerStyles('.own{}');
    second.adoptStyles(shadowRoot());
    expect(sheets).toEqual(['.shared{}.own{}']);
  });
});
