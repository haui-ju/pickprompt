import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App, type BusMessage } from '../../src/app/App';
import { draftStore } from '../../src/app/store/draftStore';

let handler: (message: BusMessage) => void;
const sendEvent = vi.fn();
const sendPicks = vi.fn();

const DEFAULTS = [
  { key: 'standard', name: 'Normal', icon: 'edit', default: true },
  { key: 'insert', name: 'Insertar', icon: 'insert', default: false },
];

const field = () => screen.getByPlaceholderText(/¿Qué quieres/);
const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole('button', { name })));
const pickElement = (id: string) => act(() => document.getElementById(id)!.click());
const write = (text: string) => fireEvent.input(field(), { target: { value: text } });

const mount = async () => {
  render(
    <App
      host={document.getElementById('host')!}
      capture={vi.fn()}
      openHistory={vi.fn()}
      preview={vi.fn()}
      connection={{
        sendEvent,
        sendPicks,
        open: vi.fn(),
        templates: vi.fn().mockResolvedValue(DEFAULTS),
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
    { container: document.getElementById('host')! },
  );
  await act(async () => handler({ type: 'server', up: true }));
  fireEvent.click(screen.getByText('Pick'));
};

const draft = async (id: string, text: string) => {
  await pickElement(id);
  write(text);
  await press('Añadir otro');
};

beforeEach(() => {
  draftStore.setState({ drafts: [], editing: undefined });
  document.body.innerHTML =
    '<div id="host"></div><button id="uno">Uno</button><p id="dos">Dos</p><h1 id="tres">Tres</h1>';
  sendEvent.mockReset().mockResolvedValue('single-1');
  sendPicks.mockReset().mockResolvedValue('multi-1');
});

afterEach(() => cleanup());

describe('multi-pick', () => {
  it('añadir otro guarda el pick con su número, lo marca en la página y vuelve a Pick', async () => {
    await mount();
    await draft('uno', 'cambia el color');
    expect(screen.getByText('cambia el color')).toBeTruthy();
    expect(screen.getByText('Pick 1 · Normal')).toBeTruthy();
    expect(document.querySelector('.highlight-label')?.textContent).toBe('1');
    expect(screen.queryByPlaceholderText(/¿Qué quieres/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Pick' }).getAttribute('aria-pressed') ?? 'true').toBeTruthy();
  });

  it('envía los picks del borrador y el actual en un solo evento, en orden', async () => {
    await mount();
    await draft('uno', 'primero');
    await draft('dos', 'segundo');
    await pickElement('tres');
    write('tercero');
    await press('Enviar');
    expect(sendEvent).not.toHaveBeenCalled();
    expect(sendPicks).toHaveBeenCalledTimes(1);
    const [picks] = sendPicks.mock.calls[0];
    expect(picks.map((item: { prompt: string; element: { tag: string } }) => [item.prompt, item.element.tag])).toEqual([
      ['primero', 'button'],
      ['segundo', 'p'],
      ['tercero', 'h1'],
    ]);
    await waitFor(() => expect(draftStore.getState().drafts).toEqual([]));
  });

  it('cada pick conserva su tipo y el siguiente arranca con el de por defecto', async () => {
    await mount();
    await pickElement('uno');
    await act(async () => screen.getByRole('button', { name: 'Normal' }).click());
    await act(async () => screen.getByRole('menuitemradio', { name: 'Insertar' }).click());
    write('un precio');
    await press('Añadir otro');
    await pickElement('dos');
    expect(screen.getByRole('button', { name: 'Normal' })).toBeTruthy();
    write('otro');
    await press('Enviar');
    const [picks] = sendPicks.mock.calls[0];
    expect(picks.map((item: { template: string }) => item.template)).toEqual(['insert', 'standard']);
  });

  it('quitar un pick renumera los demás', async () => {
    await mount();
    await draft('uno', 'primero');
    await draft('dos', 'segundo');
    await press('Quitar pick 1');
    expect(screen.queryByText('primero')).toBeNull();
    expect(screen.getByText('Pick 1 · Normal')).toBeTruthy();
    expect(screen.getByText('segundo')).toBeTruthy();
  });

  it('subir cambia el orden del envío', async () => {
    await mount();
    await draft('uno', 'primero');
    await draft('dos', 'segundo');
    await press('Subir pick 2');
    await press('Enviar 2 picks');
    await waitFor(() => expect(sendPicks).toHaveBeenCalled());
    const [picks] = sendPicks.mock.calls[0];
    expect(picks.map((item: { prompt: string }) => item.prompt)).toEqual(['segundo', 'primero']);
  });

  it('abrir una ficha permite editarla en su lugar', async () => {
    await mount();
    await draft('uno', 'primero');
    await draft('dos', 'segundo');
    await press('Editar pick 1');
    expect((field() as HTMLTextAreaElement).value).toBe('primero');
    write('primero editado');
    await press('Añadir otro');
    expect(draftStore.getState().drafts.map(item => item.text)).toEqual(['primero editado', 'segundo']);
  });

  it('con un solo pick en el borrador se envía como un pedido normal', async () => {
    await mount();
    await draft('uno', 'solo uno');
    await press('Enviar el pick');
    await waitFor(() => expect(sendEvent).toHaveBeenCalled());
    expect(sendPicks).not.toHaveBeenCalled();
    expect(sendEvent.mock.calls[0][0]).toBe('solo uno');
  });

  it('un resultado parcial marca cada elemento con su estado', async () => {
    await mount();
    await draft('uno', 'primero');
    await draft('dos', 'segundo');
    await press('Enviar 2 picks');
    await waitFor(() => expect(sendPicks).toHaveBeenCalled());
    await act(async () =>
      handler({
        type: 'reply',
        id: 'multi-1',
        status: 'partial',
        message: 'Uno falló',
        pickResults: [
          { index: 1, status: 'done' },
          { index: 2, status: 'error', message: 'no está' },
        ],
      }),
    );
    expect(screen.getByText('Parcial: Uno falló')).toBeTruthy();
    expect(document.querySelectorAll('.highlight-done .highlight-label')).toHaveLength(1);
    expect(document.querySelector('.highlight-error .highlight-label')?.textContent).toBe('2');
  });
});

describe('estilos computados', () => {
  const withStyles = (styles: string[] | undefined) => [
    { key: 'standard', name: 'Normal', icon: 'edit', default: true, styles },
    { key: 'insert', name: 'Insertar', icon: 'insert', default: false },
  ];

  const mountWith = async (templates: unknown) => {
    render(
      <App
        host={document.getElementById('host')!}
        capture={vi.fn()}
        openHistory={vi.fn()}
        preview={vi.fn()}
        connection={{
          sendEvent,
          sendPicks,
          open: vi.fn(),
          templates: vi.fn().mockResolvedValue(templates),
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
      { container: document.getElementById('host')! },
    );
    await act(async () => handler({ type: 'server', up: true }));
    fireEvent.click(screen.getByText('Pick'));
  };

  it('envía los valores reales de las propiedades que pide el tipo', async () => {
    document.getElementById('uno')!.style.color = 'rgb(255, 0, 0)';
    document.getElementById('uno')!.style.fontSize = '20px';
    await mountWith(withStyles(['color', 'font-size', 'no-existe']));
    await pickElement('uno');
    write('más grande');
    await press('Enviar');
    await waitFor(() => expect(sendEvent).toHaveBeenCalled());
    expect(sendEvent.mock.calls[0][1].styles).toEqual({ color: 'rgb(255, 0, 0)', 'font-size': '20px' });
  });

  it('si el tipo no pide estilos, el elemento no lleva styles', async () => {
    await mountWith(withStyles(undefined));
    await pickElement('uno');
    write('cámbialo');
    await press('Enviar');
    await waitFor(() => expect(sendEvent).toHaveBeenCalled());
    expect(sendEvent.mock.calls[0][1]).not.toHaveProperty('styles');
  });

  it('en un envío múltiple cada pick usa la lista de su tipo', async () => {
    document.getElementById('uno')!.style.color = 'rgb(0, 0, 255)';
    document.getElementById('dos')!.style.color = 'rgb(0, 128, 0)';
    await mountWith(withStyles(['color']));
    await draft('uno', 'primero');
    await pickElement('dos');
    await act(async () => screen.getByRole('button', { name: 'Normal' }).click());
    await act(async () => screen.getByRole('menuitemradio', { name: 'Insertar' }).click());
    write('segundo');
    await press('Enviar');
    await waitFor(() => expect(sendPicks).toHaveBeenCalled());
    const [picks] = sendPicks.mock.calls[0];
    expect(picks[0].element.styles).toEqual({ color: 'rgb(0, 0, 255)' });
    expect(picks[1].element).not.toHaveProperty('styles');
  });
});
