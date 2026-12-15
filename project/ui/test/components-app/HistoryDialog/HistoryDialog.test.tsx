import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HistoryDialog } from '../../../src/components-app/HistoryDialog/index';
import type { HistoryApi } from '../../../src/components-app/HistoryDialog/historyApi';

const summary = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  createdAt: Date.parse('2026-12-01T10:00:00'),
  template: 'standard',
  templates: ['standard'],
  state: 'done',
  prompt: `pedido ${id}`,
  picks: 0,
  ...extra,
});

const TEMPLATES = [
  { key: 'standard', name: 'Normal', icon: 'edit', default: true },
  { key: 'insert', name: 'Insertar', icon: 'insert', default: false },
];

const page = vi.fn();
const entry = vi.fn();
const rerun = vi.fn();
const onClose = vi.fn();

const api = (): HistoryApi => ({ page, entry, rerun, templates: async () => TEMPLATES }) as unknown as HistoryApi;

const mount = async () => {
  render(<HistoryDialog api={api()} onClose={onClose} />);
  await screen.findByText('pedido a');
};

const lastQuery = () => page.mock.calls.at(-1)![0];

beforeEach(() => {
  page.mockReset().mockResolvedValue({
    entries: [summary('a'), summary('b', { state: 'error', templates: ['insert'] })],
    total: 2,
  });
  entry.mockReset();
  rerun.mockReset().mockResolvedValue(undefined);
  onClose.mockReset();
});

afterEach(() => cleanup());

describe('diálogo de historial', () => {
  it('lista los pedidos con su estado y tipo, y pide la primera página al abrirse', async () => {
    await mount();
    expect(page).toHaveBeenCalledTimes(1);
    expect(lastQuery()).toEqual({ types: [], failed: false, text: '', offset: 0 });
    expect(screen.getByText('Hecho')).toBeTruthy();
    expect(screen.getByText('Error')).toBeTruthy();
    expect(screen.getByText(/Insertar/)).toBeTruthy();
  });

  it('dice cuando no hay pedidos', async () => {
    page.mockResolvedValue({ entries: [], total: 0 });
    render(<HistoryDialog api={api()} onClose={onClose} />);
    expect(await screen.findByText('No hay pedidos en el historial.')).toBeTruthy();
  });

  it('el desplegable ofrece un tipo por plantilla más Fallidos, y filtra por los marcados', async () => {
    await mount();
    await act(async () => screen.getByRole('button', { name: 'Tipo' }).click());
    expect(screen.getAllByRole('checkbox').map(box => box.closest('label')?.textContent)).toEqual([
      'Normal',
      'Insertar',
      'Fallidos',
    ]);
    await act(async () => void fireEvent.click(screen.getByLabelText('Insertar')));
    await waitFor(() => expect(lastQuery()).toMatchObject({ types: ['insert'], failed: false }));
    await act(async () => void fireEvent.click(screen.getByLabelText('Fallidos')));
    await waitFor(() => expect(lastQuery()).toMatchObject({ types: ['insert'], failed: true }));
  });

  it('la búsqueda por texto consulta con lo escrito', async () => {
    await mount();
    fireEvent.input(screen.getByLabelText('Buscar'), { target: { value: 'precio' } });
    await waitFor(() => expect(lastQuery()).toMatchObject({ text: 'precio', offset: 0 }));
  });

  it('cargar más añade la página siguiente a la lista', async () => {
    page.mockResolvedValueOnce({ entries: [summary('a'), summary('b')], total: 3 });
    page.mockResolvedValueOnce({ entries: [summary('c')], total: 3 });
    await mount();
    await act(async () => screen.getByRole('button', { name: 'Cargar más' }).click());
    expect(await screen.findByText('pedido c')).toBeTruthy();
    expect(lastQuery().offset).toBe(2);
    expect(screen.queryByRole('button', { name: 'Cargar más' })).toBeNull();
  });

  it('abrir una entrada muestra su conversación sin enviar nada', async () => {
    entry.mockResolvedValue({
      id: 'a',
      state: 'done',
      exchanges: [
        { id: 'a', prompt: 'pregunta', state: 'question', message: 'q' },
        { id: 'a2', prompt: 'respuesta del usuario', state: 'done', message: 'Cambié el color' },
      ],
      attachments: [{ name: 'x.png', kind: 'image', path: '.pickprompt/history/x/images/1-x.png' }],
    });
    await mount();
    await act(async () => screen.getByText('pedido a').click());
    expect(await screen.findByText('Cambié el color')).toBeTruthy();
    expect(screen.getByText('pregunta')).toBeTruthy();
    expect(screen.getByText(/images\/1-x\.png/)).toBeTruthy();
    expect(rerun).not.toHaveBeenCalled();
    await act(async () => screen.getByRole('button', { name: '← Volver' }).click());
    expect(await screen.findByText('pedido b')).toBeTruthy();
  });

  it('solo los fallidos se pueden reejecutar y el aviso dice que se envió', async () => {
    await mount();
    expect(screen.getAllByRole('button', { name: /^Reejecutar/ })).toHaveLength(1);
    await act(async () => screen.getByRole('button', { name: 'Reejecutar: pedido b' }).click());
    expect(rerun).toHaveBeenCalledWith('b');
    expect(await screen.findByText('Enviado a Claude: el resultado queda en el historial')).toBeTruthy();
  });

  it('si no hay agente lo dice', async () => {
    rerun.mockResolvedValue('agent_absent');
    await mount();
    await act(async () => screen.getByRole('button', { name: 'Reejecutar: pedido b' }).click());
    expect(await screen.findByText('Sin agente conectado: no se envió')).toBeTruthy();
  });
});
