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

const startMulti = () => press('Multi-pick');
const pinOf = (index: number) => screen.getByRole('button', { name: `Pick ${index}` });
const writePick = async (index: number, text: string, type?: string) => {
  await act(async () => void fireEvent.pointerEnter(pinOf(index)));
  if (type) {
    await act(async () => screen.getByRole('button', { name: 'Normal' }).click());
    await act(async () => screen.getByRole('menuitemradio', { name: type }).click());
  }
  write(text);
  await press('Guardar pick');
};
const pins = (ids: string[]) => ids.reduce((chain, id) => chain.then(() => pickElement(id)), Promise.resolve());

beforeEach(() => {
  draftStore.setState({
    drafts: [],
    editing: undefined,
    pinsHidden: false,
    listOpen: false,
    mode: 'each',
    message: '',
  });
  document.body.innerHTML =
    '<div id="host"></div><button id="uno">Uno</button><p id="dos">Dos</p><h1 id="tres">Tres</h1>';
  sendEvent.mockReset().mockResolvedValue('single-1');
  sendPicks.mockReset().mockResolvedValue('multi-1');
});

afterEach(() => cleanup());

const mountMulti = async (ids = ['uno', 'dos', 'tres']) => {
  await mount();
  await startMulti();
  await pins(ids);
};

describe('multi-pick', () => {
  it('con el multi-pick activo cada clic deja un pin vacío y el modo sigue activo', async () => {
    await mount();
    expect(screen.queryByRole('button', { name: 'Multi-pick' })?.getAttribute('aria-pressed')).toBe('false');
    await startMulti();
    await pins(['uno', 'dos', 'tres']);
    expect(screen.getByRole('button', { name: 'Multi-pick' }).getAttribute('aria-pressed')).toBe('true');
    expect([1, 2, 3].map(index => pinOf(index).textContent)).toEqual(['1', '2', '3']);
    expect(document.querySelectorAll('.pin-empty')).toHaveLength(3);
    expect(screen.queryByPlaceholderText(/¿Qué quieres/)).toBeNull();
    expect(sendEvent).not.toHaveBeenCalled();
  });

  it('pasar por un pin abre la caja de ese pick y al guardar el pin deja de verse vacío', async () => {
    await mountMulti();
    await act(async () => void fireEvent.pointerEnter(pinOf(2)));
    expect(screen.getByText('2 · p')).toBeTruthy();
    write('segundo');
    await press('Guardar pick');
    expect(screen.queryByPlaceholderText(/¿Qué quieres/)).toBeNull();
    expect(draftStore.getState().drafts.map(item => item.text)).toEqual(['', 'segundo', '']);
    expect(document.querySelectorAll('.pin-empty')).toHaveLength(2);
  });

  it('Enviar todo manda los picks en un solo evento, en orden, y sale del modo', async () => {
    await mountMulti();
    await writePick(1, 'primero');
    await writePick(2, 'segundo');
    await writePick(3, 'tercero');
    await press('Enviar todo');
    expect(sendEvent).not.toHaveBeenCalled();
    expect(sendPicks).toHaveBeenCalledTimes(1);
    const [picks] = sendPicks.mock.calls[0];
    expect(picks.map((item: { prompt: string; element: { tag: string } }) => [item.prompt, item.element.tag])).toEqual([
      ['primero', 'button'],
      ['segundo', 'p'],
      ['tercero', 'h1'],
    ]);
    await waitFor(() => expect(draftStore.getState().drafts).toEqual([]));
    expect(screen.getByRole('button', { name: 'Multi-pick' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('un pick sin texto no viaja y Enviar todo se desactiva si ninguno tiene texto', async () => {
    await mountMulti();
    expect((screen.getByRole('button', { name: 'Enviar todo' }) as HTMLButtonElement).disabled).toBe(true);
    await writePick(1, 'primero');
    await writePick(3, 'tercero');
    await press('Enviar todo');
    const [picks] = sendPicks.mock.calls[0];
    expect(picks.map((item: { prompt: string }) => item.prompt)).toEqual(['primero', 'tercero']);
  });

  it('con un solo pick con texto se envía como un pedido normal', async () => {
    await mountMulti(['uno', 'dos']);
    await writePick(1, 'solo uno');
    await press('Enviar todo');
    await waitFor(() => expect(sendEvent).toHaveBeenCalled());
    expect(sendPicks).not.toHaveBeenCalled();
    expect(sendEvent.mock.calls[0][0]).toBe('solo uno');
  });

  it('cada pick conserva su tipo, desde su caja o desde la lista', async () => {
    await mountMulti();
    await writePick(1, 'un precio', 'Insertar');
    await writePick(2, 'segundo');
    await writePick(3, 'tercero');
    await press('3 picks ▴');
    const types = screen.getAllByRole('button', { name: 'Normal' });
    await act(async () => types[1].click());
    await act(async () => screen.getByRole('menuitemradio', { name: 'Insertar' }).click());
    await press('Enviar todo');
    const [picks] = sendPicks.mock.calls[0];
    expect(picks.map((item: { template: string }) => item.template)).toEqual(['insert', 'standard', 'insert']);
  });

  it('la lista edita el texto y quitar un pick renumera los demás', async () => {
    await mountMulti(['uno', 'dos']);
    await writePick(1, 'primero');
    await writePick(2, 'segundo');
    await press('2 picks ▴');
    const area = screen.getAllByPlaceholderText('¿Qué cambiar o preguntar?')[1];
    fireEvent.input(area, { target: { value: 'segundo editado' } });
    expect(draftStore.getState().drafts[1].text).toBe('segundo editado');
    await press('Quitar pick 1');
    expect(draftStore.getState().drafts.map(item => item.text)).toEqual(['segundo editado']);
    expect(pinOf(1).textContent).toBe('1');
    expect(screen.queryByRole('button', { name: 'Pick 2' })).toBeNull();
  });

  it('el ojo oculta y vuelve a mostrar los pines', async () => {
    await mountMulti(['uno', 'dos']);
    await press('Ocultar pines');
    expect(document.querySelectorAll('.pin')).toHaveLength(0);
    await press('Mostrar pines');
    expect(document.querySelectorAll('.pin')).toHaveLength(2);
  });

  it('Escape y Vaciar salen del modo y quitan los picks', async () => {
    await mountMulti(['uno', 'dos']);
    await press('Vaciar');
    expect(draftStore.getState().drafts).toEqual([]);
    await startMulti();
    await pins(['uno']);
    act(() => void fireEvent.keyDown(document, { key: 'Escape' }));
    expect(draftStore.getState().drafts).toEqual([]);
    expect(screen.getByRole('button', { name: 'Multi-pick' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('un resultado parcial marca cada elemento con su estado', async () => {
    await mountMulti(['uno', 'dos']);
    await writePick(1, 'primero');
    await writePick(2, 'segundo');
    await press('Enviar todo');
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

describe('mensaje único o por elemento', () => {
  const useSingle = () => draftStore.setState({ mode: 'single' });

  it('con mensaje único un solo texto sirve para todos y el evento lleva el mensaje en el prompt', async () => {
    await mountMulti();
    useSingle();
    await act(async () => void fireEvent.pointerEnter(pinOf(1)));
    write('hazlos más grandes');
    await press('Guardar pick');
    expect(document.querySelectorAll('.pin-empty')).toHaveLength(0);
    await press('Enviar todo');
    const [picks, prompt] = sendPicks.mock.calls[0];
    expect(prompt).toBe('hazlos más grandes');
    expect(picks.map((item: { prompt?: string }) => item.prompt)).toEqual([undefined, undefined, undefined]);
  });

  it('el interruptor une los mensajes con saltos de línea al pasar a único y no pierde texto', async () => {
    await mountMulti(['uno', 'dos']);
    await writePick(1, 'primero');
    await writePick(2, 'segundo');
    await press('2 picks ▴');
    await act(async () => void fireEvent.click(screen.getByRole('switch')));
    expect((screen.getByPlaceholderText('Mensaje para todos los elementos') as HTMLTextAreaElement).value).toBe(
      'primero\nsegundo',
    );
  });

  it('al pasar a un mensaje por elemento el mensaje único queda en el primero', async () => {
    await mountMulti(['uno', 'dos']);
    useSingle();
    draftStore.setState({ message: 'para todos' });
    await press('2 picks ▴');
    await act(async () => void fireEvent.click(screen.getByRole('switch')));
    const areas = screen.getAllByPlaceholderText('¿Qué cambiar o preguntar?') as HTMLTextAreaElement[];
    expect(areas.map(area => area.value)).toEqual(['para todos', '']);
  });

  it('el desplegable de tipo de la lista se abre', async () => {
    await mountMulti(['uno', 'dos']);
    await press('2 picks ▴');
    await act(async () => screen.getAllByRole('button', { name: 'Normal' })[0].click());
    expect(screen.getByRole('menuitemradio', { name: 'Insertar' })).toBeTruthy();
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
    await startMulti();
    await pins(['uno', 'dos']);
    await writePick(1, 'primero');
    await writePick(2, 'segundo', 'Insertar');
    await press('Enviar todo');
    await waitFor(() => expect(sendPicks).toHaveBeenCalled());
    const [picks] = sendPicks.mock.calls[0];
    expect(picks[0].element.styles).toEqual({ color: 'rgb(0, 0, 255)' });
    expect(picks[1].element).not.toHaveProperty('styles');
  });
});
