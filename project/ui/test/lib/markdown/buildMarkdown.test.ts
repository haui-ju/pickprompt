import type { PickedElement } from '@pickprompt/common/pickedElement';
import { describe, expect, it } from 'vitest';

import { buildMarkdown } from '../../../src/lib/markdown/buildMarkdown';

const button: PickedElement = {
  tag: 'button',
  selector: 'main > button',
  source: { file: 'app/page.tsx', line: 12, precision: 'line' },
};

describe('buildMarkdown', () => {
  it('lleva elemento con su archivo, selector y mensaje', () => {
    expect(buildMarkdown({ message: ' más grande ', target: button })).toBe(
      [
        '## Pedido',
        '- Elemento: <button> en app/page.tsx:12',
        '- Selector: `main > button`',
        '- Mensaje: más grande',
      ].join('\n'),
    );
  });

  it('sin archivo usa el selector como lugar', () => {
    const { source: _source, ...bare } = button;
    expect(buildMarkdown({ message: 'x', target: bare })).toContain('- Elemento: <button> en main > button');
  });

  it('incluye el fragmento de texto seleccionado', () => {
    const target: PickedElement = { ...button, selection: { kind: 'text', text: 'Bienvenido' } };
    expect(buildMarkdown({ message: 'x', target })).toContain('- Selección: «Bienvenido»');
  });

  it('incluye las medidas y los elementos de un área', () => {
    const target: PickedElement = {
      ...button,
      selection: { kind: 'area', width: 320, height: 120, elements: ['#a', '#b'] },
    };
    expect(buildMarkdown({ message: 'x', target })).toContain('- Selección: área 320×120 (`#a`, `#b`)');
  });

  it('añade los logs como sección', () => {
    const logs = [{ level: 'error' as const, text: 'app: falló' }];
    expect(buildMarkdown({ message: 'x', target: button, logs }).split('\n').slice(-3)).toEqual([
      '',
      '### Logs',
      '- [error] app: falló',
    ]);
  });

  it('sin logs adjuntos no hay sección y sin mensaje queda un marcador', () => {
    const markdown = buildMarkdown({ message: '  ', target: button });
    expect(markdown).not.toContain('Logs');
    expect(markdown).toContain('- Mensaje: …');
  });

  it('con logs adjuntos pero sin coincidencias lo dice', () => {
    expect(buildMarkdown({ message: 'x', target: button, logs: [] })).toContain('- Sin mensajes con ese prefijo');
  });
});
