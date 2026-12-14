import { act, cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../src/app/App';
import { logStore } from '../../src/app/store/logStore';

const sendEvent = vi.fn();
const logs = [
  { level: 'error' as const, text: 'app: falló' },
  { level: 'log' as const, text: 'otro: ruido' },
];

const compose = async () => {
  render(
    <App
      host={document.getElementById('host')!}
      capture={vi.fn()}
      logs={() => logs}
      openHistory={vi.fn()}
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
      minimize={vi.fn()}
      subscribe={() => () => {}}
    />,
  );
  act(() => screen.getByRole('button', { name: 'Pick' }).click());
  await act(() => document.getElementById('save')!.click());
  fireEvent.input(screen.getByPlaceholderText('¿Qué quieres cambiar?'), { target: { value: 'Revisa el error' } });
};

const send = () => act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Enviar' })));

beforeEach(() => {
  document.body.innerHTML = '<div id="host"></div><button id="save">Guardar</button>';
  sendEvent.mockReset().mockResolvedValue('evt-1');
  logStore.setState({ enabled: false, prefix: '' });
});

afterEach(() => cleanup());

describe('logs en el compositor', () => {
  it('sin activar el botón el pedido no lleva logs', async () => {
    await compose();
    await send();
    expect(sendEvent.mock.calls[0][2].logs).toBeUndefined();
  });

  it('activo y con prefijo solo envía los mensajes que lo cumplen', async () => {
    await compose();
    act(() => screen.getByRole('button', { name: 'Adjuntar logs del navegador' }).click());
    fireEvent.input(screen.getByLabelText('Prefijo de logs'), { target: { value: 'app:' } });
    await send();
    expect(sendEvent.mock.calls[0][2].logs).toEqual([logs[0]]);
  });

  it('activo y sin prefijo envía todos', async () => {
    await compose();
    act(() => screen.getByRole('button', { name: 'Adjuntar logs del navegador' }).click());
    await send();
    expect(sendEvent.mock.calls[0][2].logs).toEqual(logs);
  });

  it('el campo de prefijo solo aparece con los logs activos', async () => {
    await compose();
    expect(screen.queryByLabelText('Prefijo de logs')).toBeNull();
    act(() => screen.getByRole('button', { name: 'Adjuntar logs del navegador' }).click());
    expect(screen.getByLabelText('Prefijo de logs')).toBeTruthy();
  });
});
