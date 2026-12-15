import { act, cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../../src/components-app/App';
import { dockStore } from '../../../src/global-store/dock/dockStore';

let button: HTMLElement;
const minimize = vi.fn();
const sendEvent = vi.fn();
const openHistory = vi.fn();
const togglePause = vi.fn();
const openShortcuts = vi.fn();

const mount = () =>
  render(
    <App
      host={document.getElementById('host')!}
      capture={vi.fn()}
      togglePause={togglePause}
      openShortcuts={openShortcuts}
      openHistory={openHistory}
      preview={vi.fn()}
      connection={{
        sendEvent,
        sendPicks: vi.fn(),
        remove: vi.fn(),
        giveUp: vi.fn(),
        templates: vi.fn().mockResolvedValue([]),
        getEvent: vi.fn(),
        locate: vi.fn(),
        open: vi.fn(),
        saveTheme: vi.fn(),
      }}
      minimize={minimize}
      subscribe={() => () => {}}
    />,
  );

const pick = async () => {
  act(() => screen.getByRole('button', { name: 'Pick' }).click());
  await act(() => button.click());
};

beforeEach(() => {
  document.body.innerHTML = '<div id="host"></div><button id="save">Guardar</button>';
  button = document.getElementById('save')!;
  sendEvent.mockReset().mockResolvedValue('evt-1');
  minimize.mockReset();
  openHistory.mockReset().mockResolvedValue(undefined);
});

afterEach(() => cleanup());

describe('barra y caja', () => {
  it('el botón Atajos abre el diálogo de atajos', () => {
    mount();
    act(() => screen.getByRole('button', { name: 'Atajos' }).click());
    expect(openShortcuts).toHaveBeenCalledTimes(1);
  });

  it('el atajo de pausa actúa en los diálogos de la app y no en los del panel', () => {
    togglePause.mockClear().mockResolvedValue(true);
    mount();
    const press = (target: EventTarget) =>
      target.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA', altKey: true, bubbles: true, composed: true }));
    const panel = document.body.appendChild(document.createElement('div'));
    panel.setAttribute('data-pickprompt', '');
    const own = panel.attachShadow({ mode: 'open' }).appendChild(document.createElement('div'));
    own.setAttribute('role', 'dialog');
    act(() => void press(own));
    expect(togglePause).not.toHaveBeenCalled();
    const page = document.body.appendChild(document.createElement('div'));
    page.setAttribute('role', 'dialog');
    act(() => void press(page));
    expect(togglePause).toHaveBeenCalledTimes(1);
  });

  it('el botón de pausa alterna entre pausar y reanudar según lo que responde la página', async () => {
    togglePause.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    mount();
    act(() => screen.getByRole('button', { name: 'Pausar animaciones' }).click());
    const resume = await screen.findByRole('button', { name: 'Reanudar animaciones' });
    expect(resume.getAttribute('aria-pressed')).toBe('true');
    act(() => resume.click());
    expect(await screen.findByRole('button', { name: 'Pausar animaciones' })).toBeTruthy();
  });

  it('el botón Historial abre el diálogo de historial', () => {
    mount();
    expect(openHistory).not.toHaveBeenCalled();
    act(() => screen.getByRole('button', { name: 'Historial' }).click());
    expect(openHistory).toHaveBeenCalledTimes(1);
  });

  it('muestra Pick con su atajo y el estado del agente', () => {
    mount();
    expect(screen.getByRole('button', { name: 'Pick' }).textContent).toContain('Alt P');
    expect(screen.getByRole('img', { name: 'Claude' })).toBeTruthy();
  });

  it('la caja se abre al elegir, se cierra con Esc y tras enviar', async () => {
    mount();
    await pick();
    const field = screen.getByPlaceholderText('¿Qué quieres cambiar?');
    expect(screen.getByRole('group', { name: 'Pedido' })).toBeTruthy();
    act(() => void fireEvent.keyDown(document, { key: 'Escape' }));
    expect(screen.queryByRole('group', { name: 'Pedido' })).toBeNull();
    expect(field.isConnected).toBe(false);

    await pick();
    fireEvent.input(screen.getByPlaceholderText('¿Qué quieres cambiar?'), { target: { value: 'x' } });
    await act(async () => void screen.getByRole('button', { name: 'Enviar' }).click());
    expect(screen.queryByRole('group', { name: 'Pedido' })).toBeNull();
    expect(screen.getByText(/Enviado/)).toBeTruthy();
  });

  it('minimizar oculta todo y avisa al cargador; el atajo la vuelve a abrir con Pick', () => {
    mount();
    act(() => screen.getByRole('button', { name: 'Minimizar' }).click());
    expect(minimize).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Pick' })).toBeNull();
    act(() => dockStore.getState().toggle());
    expect(screen.getByRole('button', { name: 'Pick' }).getAttribute('aria-pressed')).toBe('true');
    act(() => dockStore.getState().toggle());
    expect(screen.getByRole('button', { name: 'Pick' }).getAttribute('aria-pressed')).toBe('false');
  });
});
