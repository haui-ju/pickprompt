import { act, cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../../src/components-app/App';
import type { BusMessage } from '../../../src/global-store/bus/BusMessage';

let handler: (message: BusMessage) => void;
const sendEvent = vi.fn();
const getEvent = vi.fn();
const locate = vi.fn();
const open = vi.fn();
const saveTheme = vi.fn();
const remove = vi.fn();
const giveUp = vi.fn();
const templates = vi.fn();
let button: HTMLElement;
let host: HTMLElement;

const mount = () =>
  render(
    <App
      host={host}
      capture={vi.fn()}
      openHistory={vi.fn()}
      preview={vi.fn()}
      connection={{ sendEvent, sendPicks: vi.fn(), getEvent, locate, open, saveTheme, remove, giveUp, templates }}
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
  locate.mockReset().mockResolvedValue(undefined);
  open.mockReset().mockResolvedValue(true);
  saveTheme.mockReset().mockResolvedValue(true);
  remove.mockReset().mockResolvedValue(true);
  giveUp.mockReset().mockResolvedValue(true);
  templates.mockReset().mockResolvedValue([]);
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
    const element = { tag: 'button', selector: '#save', text: 'Guardar', classes: ['primary'] };
    expect(sendEvent).toHaveBeenCalledWith('cambia el color', element, {
      template: undefined,
      replyTo: undefined,
      attachments: [],
    });
    expect(locate).not.toHaveBeenCalled();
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
    ['done', 'listo', 'done'],
    ['error', 'no pude', 'error'],
  ])(
    'muestra la respuesta %s en la ventana y marca el elemento y la marca expira',
    async (status, message, markState) => {
      mount();
      await pickButton();
      await sendPrompt();
      act(() => handler({ type: 'reply', id: 'evt-1', status: status as 'done', message }));
      expect(screen.getByRole('dialog', { name: 'Respuesta' }).textContent).toContain(message);
      expect(document.body.innerHTML).toContain('id="host"');
      expect(document.querySelector('.highlight-' + markState)).toBeTruthy();
      await vi.waitFor(() => expect(document.querySelector('.highlight')).toBeNull());
    },
  );

  it('abre la ventana cuando un pedido de cambio recibe una respuesta', async () => {
    mount();
    await pickButton();
    await sendPrompt();
    act(() => handler({ type: 'reply', id: 'evt-1', status: 'answer', message: 'es azul' }));
    expect(screen.getByRole('dialog', { name: 'Respuesta' }).textContent).toContain('es azul');
    expect(document.querySelector('.highlight-done')).toBeTruthy();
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
    expect(screen.getByRole('dialog', { name: 'Respuesta' }).textContent).toContain('al instante');
    expect(document.querySelector('.highlight-done')).toBeTruthy();
  });

  it('cambia el tema en orden, lo aplica al anfitrión y lo guarda', () => {
    mount();
    const click = (name: string) => act(() => screen.getByRole('button', { name }).click());
    click('Tema: sistema');
    expect(host.getAttribute('data-theme')).toBe('light');
    click('Tema: claro');
    click('Tema: oscuro');
    expect(host.hasAttribute('data-theme')).toBe(false);
    expect(saveTheme.mock.calls.map(call => call[0])).toEqual(['light', 'dark', 'system']);
  });

  it('aplica el tema guardado y avisa de un origen no permitido', () => {
    mount();
    act(() => handler({ type: 'theme', theme: 'dark' }));
    expect(host.getAttribute('data-theme')).toBe('dark');
    act(() => handler({ type: 'rejected', origin: 'http://mi-app.test:8080' }));
    expect(screen.getByRole('status').textContent).toContain('http://mi-app.test:8080');
    act(() => handler({ type: 'agent', connected: true }));
    expect(screen.queryByRole('status')).toBeNull();
  });

  const asReactElement = () =>
    Object.assign(button, { __reactFiber$x: { _debugOwner: { type: { name: 'SaveButton' } } } });
  const source = { file: 'app/SaveButton.tsx', line: 12, component: 'SaveButton', precision: 'line' };

  it('muestra el archivo y la línea del elemento y los envía', async () => {
    asReactElement();
    locate.mockResolvedValue(source);
    mount();
    await pickButton();
    expect(locate).toHaveBeenCalledWith([{ component: 'SaveButton' }]);
    await vi.waitFor(() => expect(screen.getByText('<button> app/SaveButton.tsx:12')).toBeTruthy());
    await sendPrompt();
    await vi.waitFor(() => expect(sendEvent).toHaveBeenCalled());
    expect(sendEvent.mock.calls[0][1].source).toEqual(source);
  });

  it.each([
    ['no responde', () => new Promise(() => {})],
    ['falla', () => Promise.reject(new Error('down'))],
  ])('si la búsqueda %s se envía sin ubicación', async (_case, implementation) => {
    asReactElement();
    locate.mockImplementation(implementation);
    mount();
    await pickButton();
    await sendPrompt();
    await vi.waitFor(() => expect(sendEvent).toHaveBeenCalled());
    expect(sendEvent.mock.calls[0][1]).not.toHaveProperty('source');
  });

  it('al reconectar recupera el resultado de un evento en vuelo', async () => {
    getEvent.mockResolvedValue({ id: 'evt-1', state: 'done', message: 'llegó durante el corte' });
    mount();
    await pickButton();
    await sendPrompt();
    await act(async () => handler({ type: 'reconnected' }));
    await vi.waitFor(() =>
      expect(screen.getByRole('dialog', { name: 'Respuesta' }).textContent).toContain('llegó durante el corte'),
    );
  });

  it('al reconectar marca interrumpido lo que el servidor ya no conoce', async () => {
    getEvent.mockResolvedValue(undefined);
    mount();
    await pickButton();
    await sendPrompt();
    await act(async () => handler({ type: 'reconnected' }));
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Reintentar' })).toBeTruthy());
  });

  it('muestra la actividad mientras espera y la respuesta de varias líneas', async () => {
    mount();
    await pickButton();
    await sendPrompt();
    act(() => handler({ type: 'activity', id: 'evt-1', text: 'Leyendo app/page.tsx' }));
    expect(screen.getByText('Leyendo app/page.tsx')).toBeTruthy();
    act(() => handler({ type: 'reply', id: 'evt-1', status: 'done', message: 'línea uno\nlínea dos' }));
    expect(screen.getByRole('dialog', { name: 'Respuesta' }).textContent).toContain('línea uno\nlínea dos');
  });

  describe('aprobación pendiente', () => {
    const waiting = () =>
      act(() => handler({ type: 'activity', id: 'evt-1', text: 'Editar app/page.tsx', waiting: true }));

    it('deja de decir que trabaja y dice qué se espera', async () => {
      mount();
      await pickButton();
      await sendPrompt();
      expect(document.body.textContent).toContain('Claude está trabajando');
      waiting();
      expect(screen.getByText('Esperando tu aprobación en el editor')).toBeTruthy();
      expect(screen.getByText('Editar app/page.tsx')).toBeTruthy();
      expect(document.body.textContent).not.toContain('Claude está trabajando');
    });

    it('conserva el primer detalle si llega otro aviso y lo retira el siguiente paso', async () => {
      mount();
      await pickButton();
      await sendPrompt();
      waiting();
      act(() => handler({ type: 'activity', id: 'evt-1', text: 'Usar Edit', waiting: true }));
      expect(screen.getByText('Editar app/page.tsx')).toBeTruthy();
      act(() => handler({ type: 'activity', id: 'evt-1', text: 'Leyendo lib/a.ts' }));
      expect(screen.queryByText('Esperando tu aprobación en el editor')).toBeNull();
      expect(document.body.textContent).toContain('Claude está trabajando');
    });

    it('no queda aviso cuando Claude responde', async () => {
      mount();
      await pickButton();
      await sendPrompt();
      waiting();
      act(() => handler({ type: 'reply', id: 'evt-1', status: 'done', message: 'listo' }));
      expect(screen.queryByText('Esperando tu aprobación en el editor')).toBeNull();
    });
  });
});
