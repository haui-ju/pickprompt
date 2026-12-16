import { act, cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { useRef } from 'preact/hooks';
import { afterEach, describe, expect, it } from 'vitest';

import { useDrag } from '../../../src/lib/drag/useDrag';

const Box = ({ item }: { item: string }) => {
  const box = useRef<HTMLDivElement>(null);
  const { position, handle } = useDrag(box, item);
  return (
    <div ref={box}>
      <button {...handle}>asa</button>
      <output>{position ? `${position.left},${position.top}` : 'en su sitio'}</output>
    </div>
  );
};

const handle = () => screen.getByRole('button', { name: 'asa' });
const press = () => act(() => void fireEvent.pointerDown(handle(), { clientX: 0, clientY: 0, pointerId: 1 }));
const moveTo = (x: number, y: number) =>
  act(() => void fireEvent.pointerMove(handle(), { clientX: x, clientY: y, pointerId: 1 }));
const shown = () => screen.getByRole('status').textContent;

afterEach(() => cleanup());

describe('useDrag', () => {
  it('sigue al puntero mientras está pulsado y se queda al soltar', async () => {
    render(<Box item="a" />);
    await press();
    await moveTo(60, 40);
    expect(shown()).toBe('60,40');
    await act(() => void fireEvent.pointerUp(handle()));
    await moveTo(200, 200);
    expect(shown()).toBe('60,40');
  });

  it('no deja salir de la ventana', async () => {
    render(<Box item="a" />);
    await press();
    await moveTo(9999, -50);
    expect(shown()).toBe(`${innerWidth - 8},8`);
  });

  it('vuelve a su sitio cuando cambia lo que acompaña', async () => {
    const { rerender } = render(<Box item="a" />);
    await press();
    await moveTo(60, 40);
    await act(async () => rerender(<Box item="a" />));
    expect(shown()).toBe('60,40');
    await act(async () => rerender(<Box item="b" />));
    expect(shown()).toBe('en su sitio');
  });
});
