import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadBundle } from '../../../src/lib/bridge/loadBundle';
import type { Bridge } from '../../../src/lib/bridge/Bridge';

const bridge = (): Bridge => ({
  url: 'http://localhost:4300',
  key: 'k',
  pick: false,
  logo: '',
  logs: [],
  minimize: () => {},
});

const scripts = () => [...document.head.querySelectorAll('script')];

afterEach(() => {
  document.head.innerHTML = '';
  vi.restoreAllMocks();
});

describe('loadBundle', () => {
  it('no pide nada hasta que se llama, y entonces carga capture.js una sola vez', async () => {
    const target = bridge();
    expect(scripts()).toHaveLength(0);
    const loading = loadBundle(target, 'capture');
    const [script] = scripts();
    expect(script.src).toBe('http://localhost:4300/capture.js');
    const capture = vi.fn();
    target.capture = capture;
    script.onload?.(new Event('load'));
    expect(await loading).toBe(capture);
    expect(await loadBundle(target, 'capture')).toBe(capture);
    expect(scripts()).toHaveLength(1);
  });

  it('falla si el script no se descarga o no define la captura', async () => {
    const missing = loadBundle(bridge(), 'capture');
    scripts()[0].onerror?.(new Event('error'));
    await expect(missing).rejects.toThrow('capture');
    const empty = loadBundle(bridge(), 'capture');
    scripts()[1].onload?.(new Event('load'));
    await expect(empty).rejects.toThrow('capture');
  });
});
