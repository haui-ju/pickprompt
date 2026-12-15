import type { PickedElement } from '@pickprompt/common/pickedElement';
import { describe, expect, it } from 'vitest';

import { chipLabel } from '../../../src/lib/pick/chipLabel';
import { describeOrigin } from '../../../src/lib/pick/describeOrigin';

const area: PickedElement['selection'] = { kind: 'area', width: 320, height: 120, elements: ['a', 'b', 'c'] };

describe('selecciones en la etiqueta', () => {
  it('el chip de un área lleva sus medidas', () => {
    expect(chipLabel({ tag: 'main', selector: 'main', selection: area })).toBe('área 320×120');
  });

  it('el origen de un área cuenta los elementos y sigue mostrando el archivo', () => {
    const target = {
      tag: 'main',
      selector: 'main',
      source: { file: 'app/page.tsx', line: 4, precision: 'line' as const },
      selection: area,
    };
    expect(describeOrigin(target).label).toBe('<main> 3 elementos · app/page.tsx:4');
  });

  it('el origen de un área sin archivo usa el selector', () => {
    expect(describeOrigin({ tag: 'main', selector: 'body > main', selection: area }).label).toBe(
      '<main> 3 elementos · body > main',
    );
  });
});
