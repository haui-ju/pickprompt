import { act, cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App, type BusMessage } from '../../src/app/App';

let handler: (message: BusMessage) => void;
let button: HTMLElement;
const sendEvent = vi.fn();
const open = vi.fn();
const templates = vi.fn();

const DEFAULTS = [
  { key: 'standard', name: 'Normal', icon: 'edit', default: true },
  { key: 'insert', name: 'Insertar', icon: 'insert', default: false },
];

const compose = async () => {
  render(
    <App
      host={document.getElementById('host')!}
      connection={{
        sendEvent,
        open,
        templates,
        getEvent: vi.fn(),
        locate: vi.fn(),
        saveTheme: vi.fn(),
        remove: vi.fn(),
        giveUp: vi.fn(),
      }}
      subscribe={fn => {
        handler = fn;
        return () => {};
      }}
    />,
  );
  await act(async () => handler({ type: 'server', up: true }));
  fireEvent.click(screen.getByText('Pick'));
  await act(() => button.click());
};

const openGrid = (name = 'Normal') => act(async () => screen.getByRole('button', { name }).click());
const tiles = () => screen.getAllByRole('menuitemradio').map(tile => tile.textContent);

beforeEach(() => {
  document.body.innerHTML = '<div id="host"></div><button id="save">Guardar</button>';
  button = document.getElementById('save')!;
  sendEvent.mockReset().mockResolvedValue('t-1');
  open.mockReset().mockResolvedValue(true);
  templates.mockReset().mockResolvedValue(DEFAULTS);
});

afterEach(() => cleanup());

describe('tipos de pedido', () => {
  it('marca el de por defecto y envía el elegido con su texto de ayuda', async () => {
    await compose();
    await openGrid();
    expect(screen.getByRole('menuitemradio', { name: 'Normal' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByTitle('Un .md en .pickprompt/templates/').textContent).toBe('Tu tipo');
    await act(async () => screen.getByRole('menuitemradio', { name: 'Insertar' }).click());
    expect(screen.queryByRole('menu')).toBeNull();
    const field = screen.getByPlaceholderText('¿Qué quieres insertar?');
    fireEvent.input(field, { target: { value: 'un precio' } });
    await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Enviar' })));
    expect(sendEvent.mock.calls[0][2]).toEqual({ template: 'insert', replyTo: undefined });
  });

  it('al abrir la rejilla aparece un tipo añadido', async () => {
    await compose();
    templates.mockResolvedValue([...DEFAULTS, { key: 'estilos', name: 'Estilos', icon: 'style', default: false }]);
    await openGrid();
    await vi.waitFor(() => expect(tiles()).toEqual(['Normal', 'Insertar', 'Estilos']));
  });

  it('Escape y el clic fuera cierran solo la rejilla', async () => {
    await compose();
    await openGrid();
    act(() => void fireEvent.keyDown(document, { key: 'Escape' }));
    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.getByRole('group', { name: 'Pedido' })).toBeTruthy();
    await openGrid();
    act(() => void fireEvent.pointerDown(document.body));
    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.getByRole('group', { name: 'Pedido' })).toBeTruthy();
  });

  it('muestra el resultado con formato y abre sus archivos', async () => {
    await compose();
    fireEvent.input(screen.getByPlaceholderText('¿Qué quieres cambiar?'), { target: { value: 'azul' } });
    await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Enviar' })));
    act(() =>
      handler({
        type: 'reply',
        id: 't-1',
        status: 'done',
        message: 'md',
        blocks: [
          { type: 'text', content: [{ text: 'Cambié el color' }] },
          { type: 'files', items: [{ file: 'app/page.tsx', line: 3 }], more: 0 },
        ],
      }),
    );
    expect(screen.getByText('Cambié el color')).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByText('app/page.tsx:3')));
    expect(open).toHaveBeenCalledWith('app/page.tsx', 3);
  });
});
