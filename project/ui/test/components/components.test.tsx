import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Button } from '../../src/components/Button';
import { Logo } from '../../src/components/Logo';
import { LOGO_MARKUP } from '../../src/icons/logoMarkup';
import { Notice } from '../../src/components/Notice';
import { Panel } from '../../src/components/Panel';

afterEach(() => cleanup());

describe('componentes', () => {
  it('Button anuncia si está activo y responde al clic', () => {
    const onClick = vi.fn();
    render(
      <Button active onClick={onClick}>
        Pick
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Pick' });
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalled();
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('Button combina variante y tono, y solo es interruptor si recibe active', () => {
    render(
      <Button variant="soft" tone="error" onClick={() => undefined}>
        Borrar
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Borrar' });
    expect(button.className).toBe('button variant-soft tone-error');
    expect(button.hasAttribute('aria-pressed')).toBe(false);
  });

  it('Notice y Panel muestran su contenido', () => {
    render(
      <Panel>
        <Notice tone="warning">Sin agente conectado</Notice>
      </Panel>,
    );
    expect(screen.getByRole('status').textContent).toBe('Sin agente conectado');
  });

  it('Logo se dibuja con identificadores propios', () => {
    window.__pp = { logo: LOGO_MARKUP } as never;
    const { container } = render(<Logo />);
    expect(container.querySelector('svg')?.innerHTML).toContain('pp-logo-base');
  });
});
