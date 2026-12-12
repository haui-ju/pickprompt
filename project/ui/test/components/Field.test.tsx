import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Field } from '../../src/components/Field';

const mount = (value = 'hola') => {
  const onSubmit = vi.fn();
  const onChange = vi.fn();
  render(<Field value={value} placeholder="Escribe" onChange={onChange} onSubmit={onSubmit} />);
  return { field: screen.getByPlaceholderText('Escribe') as HTMLTextAreaElement, onSubmit, onChange };
};

afterEach(() => cleanup());

describe('Field', () => {
  it('envía con Enter y evita el salto de línea', () => {
    const { field, onSubmit } = mount();
    expect(fireEvent.keyDown(field, { key: 'Enter' })).toBe(false);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('con Shift + Enter deja saltar de línea y no envía', () => {
    const { field, onSubmit } = mount();
    expect(fireEvent.keyDown(field, { key: 'Enter', shiftKey: true })).toBe(true);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('no envía mientras se compone un carácter', () => {
    const { field, onSubmit } = mount();
    fireEvent.keyDown(field, { key: 'Enter', isComposing: true });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('avisa de cada cambio', () => {
    const { field, onChange } = mount('');
    fireEvent.input(field, { target: { value: 'nuevo' } });
    expect(onChange).toHaveBeenCalledWith('nuevo');
  });
});
