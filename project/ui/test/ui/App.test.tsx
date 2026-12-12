import { act, cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App, type BusMessage } from '../../src/ui/App';

let handler: (message: BusMessage) => void;
const sendEvent = vi.fn();
const getEvent = vi.fn();
let button: HTMLElement;
let host: HTMLElement;

const mount = () =>
  render(
    <App
      host={host}
      connection={{ sendEvent, getEvent }}
      subscribe={fn => {
        handler = fn;
        return () => {};
      }}
      markDurationMs={50}
    />,
  );

const pickButton = async () => {
  fireEvent.click(screen.getByText('Pick'));
  await act(() => button.click());
};

const sendPrompt = async (text = 'cambia el color') => {
  fireEvent.input(screen.getByPlaceholderText('¿Qué quieres cambiar?'), { target: { value: text } });
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
  });
};

beforeEach(() => {
  document.body.innerHTML = '<div id="host"></div><button id="save" class="primary">Guardar</button>';
  host = document.getElementById('host')!;
  button = document.getElementById('save')!;
  sendEvent.mockReset().mockResolvedValue('evt-1');
  getEvent.mockReset();
});

afterEach(() => cleanup());

describe('App', () => {
  it('registra etiqueta y selector del elemento elegido', async () => {
    mount();
    await pickButton();
    expect(screen.getByText('<button> #save')).toBeTruthy();
  });

  it('envía el prompt con la etiqueta y el selector y muestra "Enviado"', async () => {
    mount();
    await pickButton();
    await sendPrompt();
    expect(sendEvent).toHaveBeenCalledWith('cambia el color', { tag: 'button', selector: '#save' });
    expect(screen.getByText(/Enviado/)).toBeTruthy();
  });

  it('no envía con la caja vacía', async () => {
    mount();
    await pickButton();
    fireEvent.input(screen.getByPlaceholderText('¿Qué quieres cambiar?'), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(sendEvent).not.toHaveBeenCalled();
  });

  it('avisa si el servidor no está disponible', async () => {
    sendEvent.mockRejectedValue(new Error('down'));
    mount();
    await pickButton();
    await sendPrompt();
    expect(screen.getByText('No se pudo enviar al servidor')).toBeTruthy();
  });

  it.each([
    ['done', 'Hecho: listo', 'done'],
    ['answer', 'Respuesta: es azul', 'done'],
    ['error', 'Error: no pude', 'error'],
  ])('muestra la respuesta %s y marca el elemento y la marca expira', async (status, label, markState) => {
    mount();
    await pickButton();
    await sendPrompt();
    const message = label.split(': ')[1];
    act(() => handler({ type: 'reply', id: 'evt-1', status: status as 'done', message }));
    expect(screen.getByText(label)).toBeTruthy();
    expect(document.body.innerHTML).toContain('id="host"');
    expect(screen.getByText(label).className).toContain(status);
    expect(document.querySelector('.highlight-' + markState)).toBeTruthy();
    await vi.waitFor(() => expect(document.querySelector('.highlight')).toBeNull());
  });

  it('no cambia atributos ni estilos del elemento al marcarlo', async () => {
    mount();
    await pickButton();
    await sendPrompt();
    const before = button.outerHTML;
    act(() => handler({ type: 'reply', id: 'evt-1', status: 'done', message: 'ok' }));
    expect(button.outerHTML).toBe(before);
  });

  it('muestra y retira el aviso de agente ausente', () => {
    mount();
    expect(screen.queryByText('Sin agente conectado')).toBeNull();
    act(() => handler({ type: 'agent', connected: false }));
    expect(screen.getByText('Sin agente conectado')).toBeTruthy();
    act(() => handler({ type: 'agent', connected: true }));
    expect(screen.queryByText('Sin agente conectado')).toBeNull();
  });

  it('muestra la respuesta aunque llegue antes que el identificador del envío', async () => {
    sendEvent.mockImplementation(async () => {
      handler({ type: 'reply', id: 'evt-1', status: 'done', message: 'al instante' });
      return 'evt-1';
    });
    mount();
    await pickButton();
    await sendPrompt();
    expect(screen.getByText('Hecho: al instante')).toBeTruthy();
    expect(document.querySelector('.highlight-done')).toBeTruthy();
  });

  it('al reconectar recupera el resultado de un evento en vuelo', async () => {
    getEvent.mockResolvedValue({ id: 'evt-1', state: 'done', message: 'llegó durante el corte' });
    mount();
    await pickButton();
    await sendPrompt();
    await act(async () => handler({ type: 'reconnected' }));
    await vi.waitFor(() => expect(screen.getByText('Hecho: llegó durante el corte')).toBeTruthy());
  });

  it('al reconectar marca error si el servidor ya no conoce el evento', async () => {
    getEvent.mockResolvedValue(undefined);
    mount();
    await pickButton();
    await sendPrompt();
    await act(async () => handler({ type: 'reconnected' }));
    await vi.waitFor(() => expect(screen.getByText('Error: Servidor reiniciado')).toBeTruthy());
  });

  it('muestra la actividad mientras espera y la respuesta de varias líneas', async () => {
    mount();
    await pickButton();
    await sendPrompt();
    act(() => handler({ type: 'activity', id: 'evt-1', text: 'Leyendo app/page.tsx' }));
    expect(screen.getByText('Leyendo app/page.tsx')).toBeTruthy();
    act(() => handler({ type: 'reply', id: 'evt-1', status: 'answer', message: 'línea uno\nlínea dos' }));
    expect(document.querySelector('.status')?.textContent).toBe('Respuesta: línea uno\nlínea dos');
  });
});
