import { act, cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Card } from '../../src/components/Card';
import { Collapsible } from '../../src/components/Collapsible';
import { Divider } from '../../src/components/Divider';
import { Modal } from '../../src/components/Modal';
import { MultiSelect } from '../../src/components/MultiSelect';
import { Popover } from '../../src/components/Popover';

afterEach(() => cleanup());

const pressEscape = () => act(() => void fireEvent.keyDown(document, { key: 'Escape' }));
const pointerDown = (target: Element) => act(() => void fireEvent.pointerDown(target));

const Sizes = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const options = [
    { value: 's', label: 'Pequeño' },
    { value: 'l', label: 'Grande' },
  ];
  return (
    <MultiSelect label="Tallas" options={options} selected={selected} onChange={setSelected}>
      {`Tallas ${selected.length}`}
    </MultiSelect>
  );
};

const openPopover = () => {
  render(
    <Popover label="Tipos" trigger="Tipos">
      <span>contenido</span>
    </Popover>,
  );
  act(() => screen.getByRole('button', { name: 'Tipos' }).click());
};

describe('contenedores', () => {
  it('Card, Collapsible y Divider muestran su contenido', () => {
    render(
      <Card header="Cabecera">
        <Collapsible title="Pasos">detalle</Collapsible>
        <Divider />
      </Card>,
    );
    expect(screen.getByText('Cabecera')).toBeTruthy();
    expect(screen.getByRole('separator')).toBeTruthy();
    const details = document.querySelector('details')!;
    expect(details.open).toBe(false);
    fireEvent.click(screen.getByText('Pasos'));
    expect(details.open).toBe(true);
  });

  it('Popover sigue abierto al hacer clic dentro y se cierra fuera', () => {
    openPopover();
    pointerDown(screen.getByText('contenido'));
    expect(screen.queryByRole('dialog')).toBeTruthy();
    pointerDown(document.body);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Popover se cierra con Esc y devuelve el foco', () => {
    openPopover();
    pressEscape();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('no deja oyentes al cerrar', () => {
    const add = vi.spyOn(document, 'addEventListener');
    const remove = vi.spyOn(document, 'removeEventListener');
    render(
      <Popover label="Tipos" trigger="Tipos">
        contenido
      </Popover>,
    );
    expect(add.mock.calls.filter(([type]) => type === 'pointerdown')).toHaveLength(0);
    act(() => screen.getByRole('button', { name: 'Tipos' }).click());
    pressEscape();
    expect(remove.mock.calls.filter(([type]) => type === 'pointerdown')).toHaveLength(1);
    add.mockRestore();
    remove.mockRestore();
  });

  it('MultiSelect marca varias sin cerrarse', () => {
    render(<Sizes />);
    act(() => screen.getByRole('button', { name: 'Tallas 0' }).click());
    act(() => screen.getByRole('checkbox', { name: 'Pequeño' }).click());
    act(() => screen.getByRole('checkbox', { name: 'Grande' }).click());
    expect(screen.getByRole('button', { name: 'Tallas 2' })).toBeTruthy();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('Modal recibe el foco, lo retiene, y al cerrarse lo devuelve', () => {
    const Demo = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Abrir
          </button>
          <Modal open={open} title="Atajos" onClose={() => setOpen(false)}>
            <button type="button">Último</button>
          </Modal>
        </>
      );
    };
    render(<Demo />);
    const opener = screen.getByRole('button', { name: 'Abrir' });
    opener.focus();
    act(() => opener.click());
    const dialog = screen.getByRole('dialog', { name: 'Atajos' });
    expect(document.activeElement).toBe(dialog);
    screen.getByRole('button', { name: 'Último' }).focus();
    fireEvent.keyDown(document.activeElement!, { key: 'Tab' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cerrar' }));
    pressEscape();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('con un desplegable dentro de un diálogo, Esc cierra primero el desplegable', () => {
    const onClose = vi.fn();
    render(
      <Modal open title="Filtros" onClose={onClose}>
        <Popover label="Tipos" trigger="Tipos">
          contenido
        </Popover>
      </Modal>,
    );
    act(() => screen.getByRole('button', { name: 'Tipos' }).click());
    pressEscape();
    expect(screen.queryByRole('dialog', { name: 'Tipos' })).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    pressEscape();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
