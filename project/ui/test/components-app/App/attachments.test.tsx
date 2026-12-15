import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../../src/components-app/App';
import type { BusMessage } from '../../../src/global-store/bus/BusMessage';
import { draftStore } from '../../../src/global-store/draft/draftStore';

let handler: (message: BusMessage) => void;
const sendEvent = vi.fn();
const sendPicks = vi.fn();
const capture = vi.fn();
const preview = vi.fn();

const field = () => screen.getByPlaceholderText(/¿Qué quieres/);
const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole('button', { name })));
const pickElement = (id: string) => act(() => document.getElementById(id)!.click());
const write = (text: string) => fireEvent.input(field(), { target: { value: text } });

const attach = async (...files: File[]) => {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  await act(async () => void fireEvent.change(input));
};

const file = (name: string, content = 'hola', type = 'text/plain') => new File([content], name, { type });

const mount = async () => {
  render(
    <App
      host={document.getElementById('host')!}
      connection={{
        sendEvent,
        sendPicks,
        open: vi.fn(),
        templates: vi.fn().mockResolvedValue([{ key: 'standard', name: 'Normal', icon: 'edit', default: true }]),
        getEvent: vi.fn(),
        locate: vi.fn(),
        saveTheme: vi.fn(),
        remove: vi.fn(),
        giveUp: vi.fn(),
      }}
      capture={capture}
      openHistory={vi.fn()}
      preview={preview}
      subscribe={fn => {
        handler = fn;
        return () => {};
      }}
    />,
    { container: document.getElementById('host')! },
  );
  await act(async () => handler({ type: 'server', up: true }));
  fireEvent.click(screen.getByText('Pick'));
  await pickElement('uno');
};

beforeEach(() => {
  draftStore.setState({
    drafts: [],
    editing: undefined,
    pinsHidden: false,
    listOpen: false,
    mode: 'each',
    message: '',
  });
  document.body.innerHTML = '<div id="host"></div><button id="uno">Uno</button><p id="dos">Dos</p>';
  sendEvent.mockReset().mockResolvedValue('single-1');
  sendPicks.mockReset().mockResolvedValue('multi-1');
  capture.mockReset();
  preview.mockReset().mockResolvedValue(undefined);
});

afterEach(() => cleanup());

describe('adjuntos', () => {
  it('una imagen adjunta se abre en la vista previa y un archivo no', async () => {
    await mount();
    await attach(file('foto.png', 'png', 'image/png'), file('datos.json', '{}', 'application/json'));
    await screen.findByText('datos.json');
    expect(screen.queryByRole('button', { name: 'datos.json' })).toBeNull();
    await press('foto.png');
    expect(preview).toHaveBeenCalledWith({ name: 'foto.png', mime: 'image/png', data: btoa('png') });
  });

  it('un archivo adjunto sale como ficha y viaja en base64 con su nombre y tipo', async () => {
    await mount();
    await attach(file('datos.json', '{"a":1}', 'application/json'));
    expect(await screen.findByText('datos.json')).toBeTruthy();
    write('usa este ejemplo');
    await press('Enviar');
    await waitFor(() => expect(sendEvent).toHaveBeenCalled());
    expect(sendEvent.mock.calls[0][2].attachments).toEqual([
      { name: 'datos.json', mime: 'application/json', data: btoa('{"a":1}') },
    ]);
  });

  it('quitar una ficha evita que viaje', async () => {
    await mount();
    await attach(file('a.txt'), file('b.txt'));
    await screen.findByText('b.txt');
    await press('Quitar a.txt');
    write('x');
    await press('Enviar');
    await waitFor(() => expect(sendEvent).toHaveBeenCalled());
    expect(sendEvent.mock.calls[0][2].attachments.map((item: { name: string }) => item.name)).toEqual(['b.txt']);
  });

  it('rechaza un archivo de más de 5 MB y un sexto adjunto, y lo dice', async () => {
    await mount();
    await attach(new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'grande.bin'));
    expect(await screen.findByText('grande.bin pasa de 5 MB')).toBeTruthy();
    expect(screen.queryByText('grande.bin')).toBeNull();
    await attach(...['1', '2', '3', '4', '5', '6'].map(name => file(`${name}.txt`)));
    expect(await screen.findByText('Máximo 5 adjuntos')).toBeTruthy();
    expect(screen.queryByText('6.txt')).toBeNull();
  });

  it('capturar adjunta la imagen del elemento elegido y no se captura sin pedirlo', async () => {
    capture.mockResolvedValue(new Blob(['PNG'], { type: 'image/png' }));
    await mount();
    expect(capture).not.toHaveBeenCalled();
    await press('Capturar');
    await waitFor(() => expect(screen.getByText('captura.png')).toBeTruthy());
    expect(capture).toHaveBeenCalledWith(document.getElementById('uno'));
    write('mira cómo se ve');
    await press('Enviar');
    await waitFor(() => expect(sendEvent).toHaveBeenCalled());
    expect(sendEvent.mock.calls[0][2].attachments).toEqual([
      { name: 'captura.png', mime: 'image/png', data: btoa('PNG') },
    ]);
  });

  it('si la captura falla lo dice y el pedido se puede enviar sin ella', async () => {
    capture.mockRejectedValue(new Error('capture'));
    await mount();
    await press('Capturar');
    await waitFor(() => expect(screen.getByText('No se pudo capturar el elemento')).toBeTruthy());
    write('sin captura');
    await press('Enviar');
    await waitFor(() => expect(sendEvent).toHaveBeenCalled());
    expect(sendEvent.mock.calls[0][2].attachments).toEqual([]);
  });

  it('en un envío múltiple cada adjunto lleva el número de su pick', async () => {
    await mount();
    await press('Multi-pick');
    await pickElement('uno');
    await pickElement('dos');
    await act(async () => void fireEvent.pointerEnter(screen.getByRole('button', { name: 'Pick 1' })));
    await attach(file('uno.txt'));
    await screen.findByText('uno.txt');
    write('primero');
    await press('Guardar pick');
    await act(async () => void fireEvent.pointerEnter(screen.getByRole('button', { name: 'Pick 2' })));
    await attach(file('dos.txt'));
    await screen.findByText('dos.txt');
    write('segundo');
    await press('Guardar pick');
    await press('Enviar tanda completa');
    await waitFor(() => expect(sendPicks).toHaveBeenCalled());
    const attachments = sendPicks.mock.calls[0][3];
    expect(attachments.map((item: { name: string; pick: number }) => [item.name, item.pick])).toEqual([
      ['uno.txt', 1],
      ['dos.txt', 2],
    ]);
  });
});
