import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { showToast } from '../../../src/components-app/common/showToast';

const shadowText = () => document.querySelector('[data-pickprompt]')!.shadowRoot!.textContent ?? '';

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<div data-pickprompt></div>';
  document.querySelector('[data-pickprompt]')!.attachShadow({ mode: 'open' });
});
afterEach(() => {
  vi.runAllTimers();
  vi.useRealTimers();
});

describe('showToast', () => {
  it('un aviso nuevo reemplaza al que seguía visible', () => {
    showToast('Aviso uno');
    showToast('Aviso dos');
    expect(shadowText()).toContain('Aviso dos');
    expect(shadowText()).not.toContain('Aviso uno');
  });

  it('el aviso se cierra solo', () => {
    showToast('Aviso solo');
    vi.advanceTimersByTime(3000);
    expect(shadowText()).not.toContain('Aviso solo');
  });
});
