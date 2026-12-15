import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { copyMarkdown } from '../../../src/components-app/MarkdownPreview/copyMarkdown';

const target = { tag: 'h1', selector: 'main > h1' };

beforeEach(() => {
  document.body.innerHTML = '<div data-pickprompt></div>';
  document.querySelector('[data-pickprompt]')!.attachShadow({ mode: 'open' });
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, 'clipboard');
});

const shadowText = () => document.querySelector('[data-pickprompt]')!.shadowRoot!.textContent;

describe('copyMarkdown', () => {
  it('escribe el markdown en el portapapeles y avisa con una vista previa que se cierra sola', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    await copyMarkdown({ message: 'más grande', target });
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('- Mensaje: más grande'));
    expect(shadowText()).toContain('Copiado como markdown');
    expect(shadowText()).toContain('## Pedido');
    vi.runAllTimers();
    expect(shadowText()).toBe('');
  });

  it('si el navegador rechaza la escritura lo dice', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
    await copyMarkdown({ message: 'x', target });
    expect(shadowText()).toContain('No se pudo copiar');
  });
});
