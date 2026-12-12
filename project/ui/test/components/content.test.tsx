import { act, cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Badge } from '../../src/components/Badge';
import { Chip } from '../../src/components/Chip';
import { CodeBlock } from '../../src/components/CodeBlock';
import { EmptyState } from '../../src/components/EmptyState';
import { Highlight } from '../../src/components/Highlight';
import { Kbd } from '../../src/components/Kbd';
import { ListItem } from '../../src/components/ListItem';
import { Pin } from '../../src/components/Pin';
import { Spinner } from '../../src/components/Spinner';
import { StatusDot } from '../../src/components/StatusDot';
import { Table } from '../../src/components/Table';
import { Toast } from '../../src/components/Toast';

afterEach(() => cleanup());

const copyWith = async (writeText: () => Promise<void>) => {
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  render(<CodeBlock title="app/page.tsx" code="const a = 1;" />);
  await act(async () => screen.getByRole('button', { name: 'Copiar' }).click());
};

describe('etiquetas, contenido y avisos', () => {
  it('Chip, Badge y Pin usan tono y variante', () => {
    render(
      <>
        <Chip active>Estilos</Chip>
        <Badge tone="success">recomendada</Badge>
        <Pin empty>2</Pin>
        <Kbd>Alt</Kbd>
      </>,
    );
    expect(screen.getByText('Estilos').className).toBe('chip variant-soft-outline tone-brand');
    expect(screen.getByText('recomendada').className).toBe('badge variant-outline tone-success');
    expect(screen.getByText('2').className).toContain('pin-empty');
    expect(screen.getByText('Alt').tagName).toBe('KBD');
  });

  it('StatusDot y Spinner tienen nombre accesible', () => {
    render(
      <>
        <StatusDot tone="success" label="Conectado" />
        <Spinner />
      </>,
    );
    expect(screen.getByRole('img', { name: 'Conectado' })).toBeTruthy();
    expect(screen.getByRole('status', { name: 'Cargando' })).toBeTruthy();
  });

  it('ListItem solo es botón si recibe onClick', () => {
    const onClick = vi.fn();
    render(
      <>
        <ListItem detail="línea 12" onClick={onClick}>
          page.tsx
        </ListItem>
        <ListItem>fijo</ListItem>
        <Table>
          <tr>
            <td>Total</td>
          </tr>
        </Table>
        <EmptyState>No hay resultados</EmptyState>
      </>,
    );
    expect(screen.getAllByRole('button')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByRole('table').textContent).toBe('Total');
    expect(screen.getByText('No hay resultados')).toBeTruthy();
  });

  it('CodeBlock copia el código y lo confirma', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    await copyWith(writeText);
    expect(writeText).toHaveBeenCalledWith('const a = 1;');
    expect(screen.getByRole('button', { name: 'Copiado' })).toBeTruthy();
  });

  it('CodeBlock avisa si no puede copiar', async () => {
    await copyWith(() => Promise.reject(new Error('denied')));
    expect(screen.getByRole('button', { name: 'No se pudo copiar' })).toBeTruthy();
  });

  it('Toast muestra sus acciones y se cierra', () => {
    const onClose = vi.fn();
    render(<Toast title="Interrumpido" actions={<button type="button">Reintentar</button>} onClose={onClose} />);
    expect(screen.getByRole('status').textContent).toContain('Interrumpido');
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('Highlight se coloca en píxeles sobre el rectángulo', () => {
    const rect = { top: 40, left: 12, width: 100, height: 30 };
    render(<Highlight rect={rect} state="loading" label="button.btn" />);
    const box = document.querySelector<HTMLElement>('.highlight-loading')!;
    expect([box.style.top, box.style.left, box.style.width, box.style.height]).toEqual([
      '40px',
      '12px',
      '100px',
      '30px',
    ]);
    expect(screen.getByText('button.btn')).toBeTruthy();
  });
});
