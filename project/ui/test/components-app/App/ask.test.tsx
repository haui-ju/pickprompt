import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../../src/components-app/App';
import type { BusMessage } from '../../../src/global-store/bus/BusMessage';

let handler: (message: BusMessage) => void;
let button: HTMLElement;
const sendEvent = vi.fn();
const open = vi.fn();

const blocks: AnswerBlock[] = [
  { type: 'section', title: 'Total' },
  { type: 'conclusion', content: [{ text: 'Es el ' }, { text: 'total', style: 'strong' }] },
  { type: 'table', header: [[{ text: 'Concepto' }]], rows: [[[{ text: 'Base' }]]], more: 2 },
  { type: 'code', language: 'ts', code: 'const a = 1;', more: 0 },
  { type: 'endpoint', method: 'GET', url: '/api/rates', excerpt: '{}', more: 4 },
  { type: 'list', items: [[{ text: 'uno' }]] },
  { type: 'warning', content: [{ text: 'No se llamó' }] },
  { type: 'files', items: [{ file: 'app/page.tsx', line: 16, note: 'Lo pinta' }], more: 1 },
];

const answer = (id: string, list: AnswerBlock[] = blocks) =>
  act(() => handler({ type: 'reply', id, status: 'answer', message: 'md', blocks: list }));

const ask = async (question: string) => {
  render(
    <App
      host={document.getElementById('host')!}
      capture={vi.fn()}
      openHistory={vi.fn()}
      preview={vi.fn()}
      connection={{
        sendEvent,
        sendPicks: vi.fn(),
        getEvent: vi.fn(),
        locate: vi.fn(),
        open,
        saveTheme: vi.fn(),
        remove: vi.fn(),
        giveUp: vi.fn(),
        templates: vi.fn().mockResolvedValue([
          { key: 'standard', name: 'Normal', icon: 'edit', default: true },
          { key: 'ask', name: 'Preguntar', icon: 'ask', default: false },
        ]),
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
  act(() => screen.getByRole('button', { name: 'Normal' }).click());
  await act(async () => screen.getByRole('menuitemradio', { name: 'Preguntar' }).click());
  fireEvent.input(screen.getByPlaceholderText('¿Qué quieres saber?'), { target: { value: question } });
  await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Enviar' })));
};

beforeEach(() => {
  document.body.innerHTML = '<div id="host"></div><button id="save">Guardar</button>';
  button = document.getElementById('save')!;
  sendEvent.mockReset().mockResolvedValueOnce('a-1').mockResolvedValueOnce('a-2');
  open.mockReset().mockResolvedValue(true);
});

afterEach(() => cleanup());

describe('preguntar', () => {
  it('envía en modo pregunta y abre la ventana con todos los bloques', async () => {
    await ask('¿de dónde sale?');
    expect(sendEvent.mock.calls[0][2]).toEqual({ template: 'ask', replyTo: undefined, attachments: [] });
    expect(screen.queryByRole('dialog')).toBeNull();
    answer('a-1');
    const dialog = screen.getByRole('dialog', { name: 'Respuesta' });
    ['¿de dónde sale?', 'Total', 'Base', 'const a = 1;', 'uno', 'No se llamó', '… 2 filas más', '… 1 archivos más']
      .concat(['app/page.tsx:16', 'Lo pinta'])
      .forEach(text => expect(document.body.textContent).toContain(text));
    expect(dialog.querySelector('strong')).toBeTruthy();
    expect(document.querySelector('.element-card')).toBeNull();
    act(() => screen.getByRole('button', { name: 'Cerrar' }).click());
    expect(screen.getByText('Respuesta lista')).toBeTruthy();
  });

  it('abre el archivo en su línea y avisa si no se puede', async () => {
    open.mockResolvedValue(false);
    await ask('¿dónde?');
    answer('a-1');
    await act(async () => void fireEvent.click(screen.getByText('app/page.tsx:16')));
    expect(open).toHaveBeenCalledWith('app/page.tsx', 16);
    await vi.waitFor(() => expect(screen.getByText(/No se pudo abrir en el editor/)).toBeTruthy());
  });

  it('la repregunta se refiere a la anterior y se apila', async () => {
    await ask('primera');
    answer('a-1');
    fireEvent.input(screen.getByPlaceholderText('Seguir preguntando…'), { target: { value: 'segunda' } });
    await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Preguntar más' })));
    expect(sendEvent.mock.calls[1][2]).toEqual({ template: 'ask', replyTo: 'a-1' });
    answer('a-2', [{ type: 'text', content: [{ text: 'otra respuesta' }] }]);
    const questions = [...document.querySelectorAll('.answer-question')].map(node => node.textContent);
    expect(questions).toEqual(['primera', 'segunda']);
    expect(screen.getByText('otra respuesta')).toBeTruthy();
  });

  it('la repregunta permite cambiar el tipo y envía el elegido', async () => {
    await ask('primera');
    answer('a-1');
    const dialog = within(screen.getByRole('dialog', { name: 'Respuesta' }));
    act(() => dialog.getByRole('button', { name: 'Preguntar' }).click());
    await act(async () => screen.getByRole('menuitemradio', { name: 'Normal' }).click());
    fireEvent.input(screen.getByPlaceholderText('Seguir preguntando…'), { target: { value: 'ahora cámbialo' } });
    await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Preguntar más' })));
    expect(sendEvent.mock.calls[1][2]).toEqual({ template: 'standard', replyTo: 'a-1' });
  });

  it('se cierra con su botón y muestra el error dentro', async () => {
    await ask('algo');
    act(() => handler({ type: 'reply', id: 'a-1', status: 'error', message: 'no pude' }));
    expect(screen.getByRole('dialog').textContent).toContain('no pude');
    act(() => screen.getByRole('button', { name: 'Cerrar' }).click());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  describe('pregunta de Claude', () => {
    const question: AnswerBlock[] = [
      {
        type: 'question',
        text: [{ text: '¿De dónde sale el descuento?' }],
        options: [
          { label: 'Calcularlo', detail: 'usa lib/pricing.ts' },
          { label: 'Ejemplo', detail: 'valor fijo' },
        ],
      },
    ];
    const askBack = () => act(() => handler({ type: 'reply', id: 'a-1', status: 'question', blocks: question }));

    it('abre la ventana con las opciones y marca la primera como recomendada', async () => {
      await ask('agrega descuento');
      askBack();
      const dialog = screen.getByRole('dialog');
      expect(dialog.textContent).toContain('¿De dónde sale el descuento?');
      expect(dialog.textContent).toContain('usa lib/pricing.ts');
      expect(dialog.querySelectorAll('.question-badge')).toHaveLength(1);
      expect(dialog.querySelector('.question-option.recommended')?.textContent).toContain('Calcularlo');
    });

    it('elegir una opción envía la respuesta como continuación', async () => {
      await ask('agrega descuento');
      askBack();
      await act(async () => void fireEvent.click(screen.getByText('Ejemplo')));
      expect(sendEvent.mock.calls[1][0]).toBe('Ejemplo');
      expect(sendEvent.mock.calls[1][2]).toEqual({ template: 'ask', replyTo: 'a-1' });
    });

    it('el campo libre siempre está', async () => {
      await ask('agrega descuento');
      askBack();
      fireEvent.input(screen.getByPlaceholderText('Seguir preguntando…'), { target: { value: 'otro dato' } });
      await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Preguntar más' })));
      expect(sendEvent.mock.calls[1][0]).toBe('otro dato');
    });
  });
});
