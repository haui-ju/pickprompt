import { act, cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../../src/components-app/App';
import type { BusMessage } from '../../../src/global-store/bus/BusMessage';

let handler: (message: BusMessage) => void;
let button: HTMLElement;
const sendEvent = vi.fn();
const remove = vi.fn();
const giveUp = vi.fn();

const emit = (message: BusMessage) => act(() => handler(message));
const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole('button', { name })));

const send = async (text: string) => {
  fireEvent.click(screen.getByText('Pick'));
  await act(() => button.click());
  fireEvent.input(screen.getByPlaceholderText('¿Qué quieres cambiar?'), { target: { value: text } });
  await press('Enviar');
};

const mount = async () => {
  const connection = {
    sendEvent,
    sendPicks: vi.fn(),
    remove,
    giveUp,
    templates: vi.fn().mockResolvedValue([]),
    getEvent: vi.fn(),
    locate: vi.fn(),
    open: vi.fn(),
    saveTheme: vi.fn(),
  };
  render(
    <App
      host={document.getElementById('host')!}
      capture={vi.fn()}
      openHistory={vi.fn()}
      preview={vi.fn()}
      connection={connection}
      subscribe={fn => {
        handler = fn;
        return () => {};
      }}
    />,
  );
};

beforeEach(() => {
  document.body.innerHTML = '<div id="host"></div><button id="save">Guardar</button>';
  button = document.getElementById('save')!;
  sendEvent.mockReset().mockResolvedValueOnce('a').mockResolvedValueOnce('b');
  remove.mockReset().mockResolvedValue(true);
  giveUp.mockReset().mockResolvedValue(true);
});

afterEach(() => cleanup());

describe('cola e interrupción', () => {
  it('muestra la posición de lo que espera y permite quitarlo', async () => {
    await mount();
    await send('primero');
    await send('segundo');
    emit({ type: 'queue', active: 'a', waiting: ['ajeno', 'b'] });
    expect(document.body.textContent).toContain('En cola 2 de 2');
    await press('Quitar');
    expect(remove).toHaveBeenCalledWith('b');
    await vi.waitFor(() => expect(document.body.textContent).not.toContain('En cola'));
  });

  it('marca en la página el elemento de cada pedido que espera su turno', async () => {
    await mount();
    await send('primero');
    await send('segundo');
    expect(document.querySelector('.highlight-aside')).toBeNull();
    emit({ type: 'queue', active: 'a', waiting: ['b'] });
    expect(document.querySelectorAll('.highlight-aside')).toHaveLength(1);
    emit({ type: 'queue', active: 'b', waiting: [] });
    expect(document.querySelector('.highlight-aside')).toBeNull();
  });

  it('deja de esperar el pedido en curso y permite reintentarlo', async () => {
    await mount();
    await send('primero');
    emit({ type: 'queue', active: 'a', waiting: [] });
    await press('Dejar de esperar');
    expect(giveUp).toHaveBeenCalledWith('a');
    emit({ type: 'interrupted', id: 'a' });
    expect(screen.getByText('Pedido interrumpido')).toBeTruthy();
    await press('Reintentar');
    expect(sendEvent.mock.calls[1][0]).toBe('primero');
    expect(sendEvent.mock.calls[1][2]).toMatchObject({ retryOf: 'a' });
    expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull();
  });

  it('muestra la respuesta tardía de un pedido interrumpido', async () => {
    await mount();
    await send('primero');
    emit({ type: 'interrupted', id: 'a' });
    emit({ type: 'reply', id: 'a', status: 'done', message: 'al final sí' });
    expect(screen.getByRole('dialog', { name: 'Respuesta' }).textContent).toContain('al final sí');
    expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull();
  });

  it('sin agente no envía y conserva el texto', async () => {
    sendEvent.mockReset().mockRejectedValue(new Error('agent_absent'));
    await mount();
    await send('no te pierdas');
    expect(screen.getByText('Sin agente conectado: no se envió')).toBeTruthy();
    expect((screen.getByPlaceholderText('¿Qué quieres cambiar?') as HTMLTextAreaElement).value).toBe('no te pierdas');
  });

  it('distingue servidor apagado de sin agente', async () => {
    await mount();
    emit({ type: 'agent', connected: false });
    expect(screen.getByRole('status').className).toContain('tone-warning');
    emit({ type: 'server', up: false });
    expect(screen.getByRole('status').textContent).toContain('Servidor apagado');
    expect(screen.getByRole('status').className).toContain('tone-error');
    emit({ type: 'server', up: true });
    emit({ type: 'agent', connected: true });
    expect(screen.queryByRole('status')).toBeNull();
  });
});

describe('tarjeta movible', () => {
  const card = () => document.querySelector<HTMLElement>('.element-card')!;
  const moveCard = () =>
    act(async () => {
      const grip = card().querySelector('.drag-grip')!;
      fireEvent.pointerDown(grip, { clientX: 0, clientY: 0, pointerId: 1 });
      fireEvent.pointerMove(grip, { clientX: 60, clientY: 40, pointerId: 1 });
    });

  it('se mueve mientras procesa y el resultado sale donde se dejó', async () => {
    await mount();
    await send('primero');
    emit({ type: 'queue', active: 'a', waiting: [] });
    await moveCard();
    expect(card().style.left).toBe('60px');
    emit({ type: 'reply', id: 'a', status: 'done', message: 'hecho' });
    expect(card()).toBeNull();
    await press('Cerrar');
    expect(card().textContent).toContain('hecho');
    expect(card().style.left).toBe('60px');
  });

  it('movida se sigue pudiendo descartar', async () => {
    await mount();
    await send('primero');
    emit({ type: 'queue', active: 'a', waiting: [] });
    emit({ type: 'interrupted', id: 'a' });
    await press('Cerrar');
    await moveCard();
    await press('Descartar');
    expect(card()).toBeNull();
  });
});
