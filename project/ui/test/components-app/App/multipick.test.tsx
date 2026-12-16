import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../../src/components-app/App';
import type { BusMessage } from '../../../src/global-store/bus/BusMessage';
import { draftStore } from '../../../src/global-store/draft/draftStore';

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
    const composer = within(screen.getByRole('group', { name: 'Pedido' }));
    await act(async () => composer.getByRole('button', { name: 'Normal' }).click());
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
    queued: false,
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

  it('Enviar tanda completa manda los picks en un solo evento, en orden, y sale del modo', async () => {
    await mountMulti();
    await writePick(1, 'primero');
    await writePick(2, 'segundo');
    await writePick(3, 'tercero');
    await press('Enviar tanda completa');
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

  it('un pick sin texto no viaja y Enviar tanda completa se desactiva si ninguno tiene texto', async () => {
    await mountMulti();
    expect((screen.getByRole('button', { name: 'Enviar tanda completa' }) as HTMLButtonElement).disabled).toBe(true);
    await writePick(1, 'primero');
    await writePick(3, 'tercero');
    await press('Enviar tanda completa');
    const [picks] = sendPicks.mock.calls[0];
    expect(picks.map((item: { prompt: string }) => item.prompt)).toEqual(['primero', 'tercero']);
  });

  it('con un solo pick con texto se envía como un pedido normal', async () => {
    await mountMulti(['uno', 'dos']);
    await writePick(1, 'solo uno');
    await press('Enviar tanda completa');
    await waitFor(() => expect(sendEvent).toHaveBeenCalled());
    expect(sendPicks).not.toHaveBeenCalled();
    expect(sendEvent.mock.calls[0][0]).toBe('solo uno');
  });

  it('cada pick conserva su tipo, desde su caja o desde la lista', async () => {
    await mountMulti();
    await writePick(1, 'un precio', 'Insertar');
    await writePick(2, 'segundo');
    await writePick(3, 'tercero');
    const types = screen.getAllByRole('button', { name: 'Normal' });
    await act(async () => types[1].click());
    await act(async () => screen.getByRole('menuitemradio', { name: 'Insertar' }).click());
    await press('Enviar tanda completa');
    const [picks] = sendPicks.mock.calls[0];
    expect(picks.map((item: { template: string }) => item.template)).toEqual(['insert', 'standard', 'insert']);
  });

  it('la lista edita el texto y quitar un pick renumera los demás', async () => {
    await mountMulti(['uno', 'dos']);
    await writePick(1, 'primero');
    await writePick(2, 'segundo');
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
    await press('Enviar tanda completa');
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
    expect(within(screen.getByRole('dialog', { name: 'Respuesta' })).getByText('Uno falló')).toBeTruthy();
    expect(document.querySelectorAll('.highlight-done .highlight-label')).toHaveLength(1);
    expect(document.querySelector('.highlight-error .highlight-label')?.textContent).toBe('2');
  });
});

describe('respuesta del multi-pick', () => {
  const answer = () => screen.queryByRole('dialog', { name: 'Respuesta' });
  const replyTo = (id: string, message: string) =>
    act(async () => handler({ type: 'reply', id, status: 'done', message }));

  const sendBatch = async () => {
    await mountMulti(['uno', 'dos']);
    await writePick(1, 'primero');
    await writePick(2, 'segundo');
    await press('Enviar tanda completa');
    await waitFor(() => expect(sendPicks).toHaveBeenCalled());
  };

  const sendQueue = async () => {
    draftStore.setState({ queued: true });
    sendEvent.mockReset().mockResolvedValueOnce('cola-1').mockResolvedValueOnce('cola-2');
    await mountMulti(['uno', 'dos']);
    await writePick(1, 'primero');
    await writePick(2, 'segundo');
    await press('Enviar en cola');
    await waitFor(() => expect(sendEvent).toHaveBeenCalledTimes(2));
  };

  it('sin bloque de picks marca todos con el estado de la respuesta', async () => {
    await mountMulti(['uno', 'dos']);
    await act(async () => draftStore.setState({ mode: 'single', message: 'ambos' }));
    await press('Enviar picks');
    await waitFor(() => expect(sendPicks).toHaveBeenCalled());
    await act(async () => handler({ type: 'reply', id: 'multi-1', status: 'error', message: 'no pude' }));
    expect([...document.querySelectorAll('.highlight-error .highlight-label')].map(label => label.textContent)).toEqual(
      ['1', '2'],
    );
  });

  it('la tanda responde en la ventana de respuesta, con seguir preguntando y sus marcas', async () => {
    await sendBatch();
    await act(async () =>
      handler({
        type: 'reply',
        id: 'multi-1',
        status: 'done',
        message: 'Hechos los dos',
        pickResults: [
          { index: 1, status: 'done' },
          { index: 2, status: 'done' },
        ],
      }),
    );
    expect(within(answer()!).getByText('Hechos los dos')).toBeTruthy();
    expect(within(answer()!).getByPlaceholderText('Seguir preguntando…')).toBeTruthy();
    expect(document.querySelectorAll('.highlight-done .highlight-label')).toHaveLength(2);
  });

  it('seguir preguntando tras una tanda encadena el pedido a ella, sobre el primer pick', async () => {
    await sendBatch();
    await replyTo('multi-1', 'Hechos los dos');
    sendEvent.mockReset().mockResolvedValue('follow-1');
    const input = within(answer()!).getByPlaceholderText('Seguir preguntando…');
    fireEvent.input(input, { target: { value: '¿y el borde?' } });
    await press('Preguntar más');
    await waitFor(() => expect(sendEvent).toHaveBeenCalled());
    const [prompt, target, options] = sendEvent.mock.calls[0];
    expect([prompt, target.tag, options.replyTo]).toEqual(['¿y el borde?', 'button', 'multi-1']);
    await replyTo('follow-1', 'El borde también');
    expect(within(answer()!).getByText('Hechos los dos')).toBeTruthy();
    expect(within(answer()!).getByText('El borde también')).toBeTruthy();
  });

  it('una tanda interrumpida lo dice en la ventana de respuesta', async () => {
    await sendBatch();
    await act(async () => handler({ type: 'interrupted', id: 'multi-1' }));
    expect(within(answer()!).getByText('Pedido interrumpido')).toBeTruthy();
  });

  it('en la cola cada respuesta se ve en la tarjeta, sin ventana de respuesta', async () => {
    await sendQueue();
    await replyTo('cola-1', 'Listo el primero');
    expect(screen.getByText('Hecho: Listo el primero')).toBeTruthy();
    expect(answer()).toBeNull();
  });

  it('reintentar un pedido interrumpido de la cola sigue sin abrir la ventana de respuesta', async () => {
    await sendQueue();
    await act(async () => handler({ type: 'interrupted', id: 'cola-1' }));
    sendEvent.mockReset().mockResolvedValue('cola-3');
    await press('Reintentar');
    await waitFor(() => expect(sendEvent).toHaveBeenCalled());
    await replyTo('cola-3', 'Ahora sí');
    expect(screen.getByText('Hecho: Ahora sí')).toBeTruthy();
    expect(answer()).toBeNull();
  });
});

describe('mensaje único o por elemento', () => {
  const useSingle = () => draftStore.setState({ mode: 'single' });

  it('con mensaje único un solo texto sirve para todos y el evento lleva el mensaje en el prompt', async () => {
    await mountMulti();
    await act(async () => useSingle());
    await act(async () => void fireEvent.pointerEnter(pinOf(1)));
    write('hazlos más grandes');
    await press('Guardar pick');
    expect(document.querySelectorAll('.pin-empty')).toHaveLength(0);
    await press('Enviar tanda completa');
    const [picks, prompt] = sendPicks.mock.calls[0];
    expect(prompt).toBe('hazlos más grandes');
    expect(picks.map((item: { prompt?: string }) => item.prompt)).toEqual([undefined, undefined, undefined]);
  });

  it('el interruptor une los mensajes con saltos de línea al pasar a único y no pierde texto', async () => {
    await mountMulti(['uno', 'dos']);
    await writePick(1, 'primero');
    await writePick(2, 'segundo');
    await act(async () => void fireEvent.click(screen.getByRole('switch', { name: 'Un mensaje por elemento' })));
    expect((screen.getByPlaceholderText('Mensaje') as HTMLTextAreaElement).value).toBe('primero\nsegundo');
  });

  it('al pasar a un mensaje por elemento el mensaje único queda en el primero', async () => {
    await mountMulti(['uno', 'dos']);
    await act(async () => draftStore.setState({ mode: 'single', message: 'para todos' }));
    await act(async () => void fireEvent.click(screen.getByRole('switch', { name: 'Un mensaje por elemento' })));
    const areas = screen.getAllByPlaceholderText('¿Qué cambiar o preguntar?') as HTMLTextAreaElement[];
    expect(areas.map(area => area.value)).toEqual(['para todos', '']);
  });

  it('por defecto hay un solo tipo para todos y se elige desde el pie de la lista', async () => {
    await mountMulti(['uno', 'dos']);
    await act(async () => draftStore.setState({ mode: 'single' }));
    expect(screen.getAllByRole('button', { name: 'Normal' })).toHaveLength(1);
    await act(async () => screen.getByRole('button', { name: 'Normal' }).click());
    await act(async () => screen.getByRole('menuitemradio', { name: 'Insertar' }).click());
    expect(draftStore.getState().drafts.map(item => item.template)).toEqual(['insert', 'insert']);
  });

  it('al pasar a un tipo único gana el que más se repite', async () => {
    await mountMulti(['uno', 'dos', 'tres']);
    const kinds = ['standard', 'ask', 'ask'];
    draftStore.setState(state => ({
      drafts: state.drafts.map((draft, index) => ({ ...draft, template: kinds[index] })),
    }));
    await act(async () => void fireEvent.click(screen.getByRole('switch', { name: 'Un mensaje por elemento' })));
    expect(draftStore.getState().drafts.map(item => item.template)).toEqual(['ask', 'ask', 'ask']);
  });

  it('el mensaje de la lista recibe el foco al abrirla', async () => {
    await mountMulti(['uno', 'dos']);
    await act(async () => useSingle());
    const field = screen.getByPlaceholderText('Mensaje');
    expect((field.getRootNode() as ShadowRoot).activeElement).toBe(field);
  });

  it('al activar el multi-pick la lista se abre sola', async () => {
    await mount();
    await startMulti();
    expect(screen.getByRole('dialog', { name: 'Picks' })).toBeTruthy();
  });

  it('vaciar borra también el mensaje único', async () => {
    await mountMulti(['uno', 'dos']);
    await act(async () => draftStore.setState({ mode: 'single' }));
    await act(async () => void fireEvent.pointerEnter(pinOf(1)));
    write('un mensaje');
    await press('Guardar pick');
    expect(draftStore.getState().message).toBe('un mensaje');
    await press('Vaciar');
    expect(draftStore.getState().message).toBe('');
  });

  it('la caja de un pick trae los interruptores al pie', async () => {
    await mountMulti(['uno', 'dos']);
    await act(async () => void fireEvent.pointerEnter(pinOf(1)));
    const composer = within(screen.getByRole('group', { name: 'Pedido' }));
    expect(composer.getByRole('switch', { name: 'Un mensaje por elemento' })).toBeTruthy();
    expect(composer.getByRole('switch', { name: 'Enviar en cola' })).toBeTruthy();
  });

  it('con tipo único el tipo elegido en la caja de un pick vale para todos', async () => {
    await mountMulti(['uno', 'dos']);
    await act(async () => draftStore.setState({ mode: 'single' }));
    await writePick(1, 'texto', 'Insertar');
    expect(draftStore.getState().drafts.map(item => item.template)).toEqual(['insert', 'insert']);
  });

  it('la lista se puede mover con su asa', async () => {
    await mountMulti(['uno', 'dos']);
    const list = screen.getByRole('dialog', { name: 'Picks' });
    const grip = within(list).getByRole('button', { name: 'Mover' });
    await act(async () => void fireEvent.pointerDown(grip, { clientX: 10, clientY: 10, pointerId: 1 }));
    await act(async () => void fireEvent.pointerMove(grip, { clientX: 60, clientY: 40, pointerId: 1 }));
    expect(list.style.left).not.toBe('');
  });

  it('el pie de la lista trae un botón para enviar que envía todos los picks', async () => {
    await mountMulti(['uno', 'dos']);
    await act(async () => draftStore.setState({ mode: 'single', message: 'para todos' }));
    await press('Enviar picks');
    await waitFor(() => expect(sendPicks).toHaveBeenCalled());
    expect(sendPicks.mock.calls[0][1]).toBe('para todos');
  });

  it('el botón de enviar de la lista está desactivado sin mensaje', async () => {
    await mountMulti(['uno', 'dos']);
    await act(async () => draftStore.setState({ mode: 'single', message: '' }));
    expect((screen.getByRole('button', { name: 'Enviar picks' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('enviar uno por uno manda un evento por pick, en orden, cada uno con su mensaje, tipo y posición', async () => {
    await mountMulti(['uno', 'dos']);
    await writePick(1, 'primero');
    await writePick(2, 'segundo', 'Insertar');
    await act(async () => void fireEvent.click(screen.getByRole('switch', { name: 'Enviar en cola' })));
    await press('Enviar en cola');
    await waitFor(() => expect(sendEvent).toHaveBeenCalledTimes(2));
    expect(sendEvent.mock.calls.map(call => call[0])).toEqual(['primero', 'segundo']);
    expect(sendEvent.mock.calls[1][2].template).toBe('insert');
    expect(sendPicks).not.toHaveBeenCalled();
    await waitFor(() => expect(draftStore.getState().drafts).toEqual([]));
  });

  it('el interruptor de enviar uno por uno solo aparece con un mensaje por elemento', async () => {
    await mountMulti(['uno', 'dos']);
    expect(screen.queryByRole('switch', { name: 'Enviar en cola' })).not.toBeNull();
    await act(async () => draftStore.setState({ mode: 'single' }));
    expect(screen.queryByRole('switch', { name: 'Enviar en cola' })).toBeNull();
  });

  it('si un envío uno por uno falla se detiene y conserva los picks', async () => {
    await mountMulti(['uno', 'dos', 'tres']);
    await writePick(1, 'primero');
    await writePick(2, 'segundo');
    await writePick(3, 'tercero');
    await act(async () => draftStore.setState({ queued: true }));
    sendEvent.mockResolvedValueOnce('id-1').mockRejectedValueOnce(new Error('boom'));
    await press('Enviar en cola');
    await waitFor(() => expect(sendEvent).toHaveBeenCalledTimes(2));
    expect(draftStore.getState().drafts).toHaveLength(3);
  });

  it('el desplegable de tipo de la lista se abre', async () => {
    await mountMulti(['uno', 'dos']);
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
    await press('Enviar tanda completa');
    await waitFor(() => expect(sendPicks).toHaveBeenCalled());
    const [picks] = sendPicks.mock.calls[0];
    expect(picks[0].element.styles).toEqual({ color: 'rgb(0, 0, 255)' });
    expect(picks[1].element).not.toHaveProperty('styles');
  });
});
