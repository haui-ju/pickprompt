import type { ShortcutsView } from '@pickprompt/common/shortcutKeys';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ShortcutsDialog } from '../../../src/components-app/ShortcutsDialog/index';

const view = (area = 'Alt+S'): ShortcutsView => ({
  pick: { name: 'Alt+P', signature: '1000KeyP' },
  through: { name: 'Tab', signature: '0000Tab' },
  area: { name: area, signature: '1000KeyS' },
  pause: { name: 'Alt+A', signature: '1000KeyA' },
  markdown: { name: 'Alt+M', signature: '1000KeyM' },
});

const setup = (save = vi.fn().mockResolvedValue(view('Alt+K')), reset = vi.fn().mockResolvedValue(view())) => {
  const onChange = vi.fn();
  render(<ShortcutsDialog api={{ save, reset }} initial={view()} onChange={onChange} onClose={vi.fn()} />);
  return { save, reset, onChange };
};

const recordArea = () => {
  act(() => screen.getByText('Alt S').click());
  const recorder = screen.getByText('Pulsa la combinación…');
  fireEvent.keyDown(recorder, { code: 'KeyK', altKey: true });
};

afterEach(() => cleanup());

describe('diálogo de atajos', () => {
  it('muestra cada acción con su combinación y las fijas', () => {
    setup();
    ['Alt P', 'Tab', 'Alt S', 'Alt A', 'Alt M', 'Enter', 'Esc'].forEach(keys =>
      expect(screen.getByText(keys)).toBeTruthy(),
    );
  });

  it('pulsar una fila y luego una combinación la guarda y avisa al panel', async () => {
    const { save, onChange } = setup();
    recordArea();
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith(view('Alt+K')));
    expect(save).toHaveBeenCalledWith({ area: 'Alt+K' });
    expect(await screen.findByText('Alt K')).toBeTruthy();
  });

  it('solo modificadores no guardan nada y siguen esperando', () => {
    const { save } = setup();
    act(() => screen.getByText('Alt S').click());
    fireEvent.keyDown(screen.getByText('Pulsa la combinación…'), { code: 'AltLeft', altKey: true });
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByText('Pulsa la combinación…')).toBeTruthy();
  });

  it('si el servidor la rechaza muestra el motivo bajo la fila', async () => {
    setup(vi.fn().mockRejectedValue(new Error('dos acciones no pueden usar el mismo atajo')));
    recordArea();
    expect(await screen.findByText('dos acciones no pueden usar el mismo atajo')).toBeTruthy();
  });

  it('Restablecer vuelve a los valores por defecto', async () => {
    const { reset, onChange } = setup();
    act(() => screen.getByRole('button', { name: 'Restablecer' }).click());
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith(view()));
    expect(reset).toHaveBeenCalled();
  });
});
