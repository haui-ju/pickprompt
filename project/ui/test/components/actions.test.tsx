import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Button } from '../../src/components/Button';
import { Checkbox } from '../../src/components/Checkbox';
import { Icon } from '../../src/components/Icon';
import { SegmentedControl } from '../../src/components/SegmentedControl';
import { TextInput } from '../../src/components/TextInput';
import { Tooltip } from '../../src/components/Tooltip';

afterEach(() => cleanup());

describe('acciones y formulario', () => {
  it('Button de icono tiene nombre, admite atributos nativos y deshabilitado no responde', () => {
    const onClick = vi.fn();
    render(
      <Tooltip text="Enviar">
        <Button size="icon" aria-label="Enviar" disabled onClick={onClick}>
          <Icon name="send" />
        </Button>
      </Tooltip>,
    );
    const button = screen.getByRole('button', { name: 'Enviar' });
    button.click();
    expect(onClick).not.toHaveBeenCalled();
    expect(button.className).toContain('button-icon');
    expect(screen.getByRole('tooltip').textContent).toBe('Enviar');
  });

  it('TextInput informa su valor', () => {
    const onChange = vi.fn();
    render(<TextInput label="Buscar" value="" onChange={onChange} />);
    fireEvent.input(screen.getByRole('textbox', { name: 'Buscar' }), { target: { value: 'hero' } });
    expect(onChange).toHaveBeenCalledWith('hero');
  });

  it('Checkbox informa si queda marcada', () => {
    const onChange = vi.fn();
    render(
      <Checkbox checked={false} onChange={onChange}>
        Estilos
      </Checkbox>,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: 'Estilos' }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('SegmentedControl deja una sola opción marcada y avisa del cambio', () => {
    const onChange = vi.fn();
    const options = [
      { value: 'top', label: 'Arriba' },
      { value: 'bottom', label: 'Abajo' },
    ];
    render(<SegmentedControl label="Posición" options={options} value="top" onChange={onChange} />);
    const radios = screen.getAllByRole('radio') as HTMLInputElement[];
    expect(radios.filter(radio => radio.checked)).toHaveLength(1);
    fireEvent.click(screen.getByRole('radio', { name: 'Abajo' }));
    expect(onChange).toHaveBeenCalledWith('bottom');
  });
});
