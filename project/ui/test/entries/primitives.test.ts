import { describe, expect, it } from 'vitest';

import { primitives } from '../../src/entries/primitives';

describe('primitives', () => {
  it('describe un botón con su selector, su texto y sus marcos de origen', () => {
    document.body.innerHTML = '<button id="save">Guardar</button>';
    const button = document.getElementById('save')!;
    button.setAttribute('data-pickprompt-source', '/app/src/A.tsx:3:5');
    expect(primitives.describeElement(button)).toMatchObject({ tag: 'button', selector: '#save', text: 'Guardar' });
    expect(primitives.collectFrames(button)[0].location).toEqual({ file: '/app/src/A.tsx', line: 3, column: 5 });
  });
});
