import { createRequire } from 'node:module';

import { describe, expect, it } from 'vitest';

import { findVueMarks } from '../../src/vite/findVueMarks';
import { markPositions } from '../../src/vite/markPositions';
import pickprompt from '../../src/vite/pickprompt';

const root = '/app';
const plugin = () => {
  const made = pickprompt();
  made.configResolved({ root });
  return made;
};

const TSX = `export const Card = ({ label }: { label: string }) => (
  <>
    <div className="card">
      <Button>{label}</Button>
      <input type="text" />
    </div>
  </>
);
`;

describe('plugin de Vite', () => {
  it('marca solo los elementos HTML con su línea, sin mover las líneas', () => {
    const { code } = plugin().transform(TSX, '/app/src/Card.tsx')!;
    expect(code).toContain('<div data-pickprompt-source="/app/src/Card.tsx:3:5" className="card">');
    expect(code).toContain('<input data-pickprompt-source="/app/src/Card.tsx:5:7" type="text" />');
    expect(code).toContain('<Button>{label}</Button>');
    expect(code.split('\n')).toHaveLength(TSX.split('\n').length);
  });

  it('solo actúa en el servidor de desarrollo y sobre archivos del proyecto', () => {
    expect(plugin().apply).toBe('serve');
    expect(plugin().transform(TSX, '/app/node_modules/x/Card.tsx')).toBeUndefined();
    expect(plugin().transform(TSX, '/otro/Card.tsx')).toBeUndefined();
    expect(plugin().transform('const a = 1;', '/app/src/a.ts')).toBeUndefined();
  });

  it('marca las etiquetas de una plantilla Vue y deja los componentes', () => {
    const sfc = '<template>\n  <main>\n    <SaveButton />\n  </main>\n</template>\n';
    const compiler = createRequire(import.meta.url)('@vue/compiler-sfc');
    const code = markPositions(sfc, '/app/A.vue', findVueMarks(sfc, compiler));
    expect(code).toContain('<main data-pickprompt-source="/app/A.vue:2:3">');
    expect(code).toContain('<SaveButton />');
  });
});
