import { act, cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';

import { DraggablePopup } from '../../src/components/DraggablePopup';

const drag = () => {
  const grip = screen.getByRole('button', { name: 'Mover' });
  return act(async () => {
    fireEvent.pointerDown(grip, { clientX: 0, clientY: 0, pointerId: 1 });
    fireEvent.pointerMove(grip, { clientX: 60, clientY: 40, pointerId: 1 });
  });
};

const popup = () => screen.getByRole('dialog');

afterEach(() => cleanup());

describe('DraggablePopup', () => {
  it('pone el asa arriba y conserva el estilo de anclaje hasta que se mueve', async () => {
    render(
      <DraggablePopup role="dialog" style={{ left: '5px', width: '300px' }}>
        contenido
      </DraggablePopup>,
    );
    expect(popup().firstElementChild).toBe(screen.getByRole('button', { name: 'Mover' }));
    expect(popup().style.left).toBe('5px');
    await drag();
    expect([popup().style.left, popup().style.top, popup().style.width]).toEqual(['60px', '40px', '300px']);
  });

  it('con cabecera el asa va dentro de ella', () => {
    render(
      <DraggablePopup role="dialog" header={<strong>2 picks</strong>}>
        contenido
      </DraggablePopup>,
    );
    expect(popup().querySelector('header > .drag-grip + strong')).toBeTruthy();
  });

  it('cerrado no pinta nada y al abrirlo recuerda dónde estaba', async () => {
    const view = (open: boolean) => (
      <DraggablePopup role="dialog" open={open}>
        contenido
      </DraggablePopup>
    );
    const { rerender } = render(view(true));
    await drag();
    await act(async () => rerender(view(false)));
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => rerender(view(true)));
    expect(popup().style.left).toBe('60px');
  });

  it('al moverlo limita el alto a lo que queda de ventana', async () => {
    render(
      <DraggablePopup role="dialog" maxHeight="50vh">
        contenido
      </DraggablePopup>,
    );
    await drag();
    expect(popup().style.maxHeight).toContain('48px');
  });
});
