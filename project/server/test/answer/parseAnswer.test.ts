import { describe, expect, it } from 'vitest';

import { parseAnswer } from '../../src/answer/parseAnswer';

const plain = (text: string) => [{ text }];

describe('parseAnswer', () => {
  it('reconoce conclusión, sección, texto con negrita y código, y aviso', () => {
    const blocks = parseAnswer(
      '## Total\n\n> Es el total de **2 noches**.\n\nSale de `lib/pricing.ts`.\n\n> [!aviso] No se llamó al endpoint.',
    );
    expect(blocks).toEqual([
      { type: 'section', title: 'Total' },
      {
        type: 'conclusion',
        content: [{ text: 'Es el total de ' }, { text: '2 noches', style: 'strong' }, { text: '.' }],
      },
      { type: 'text', content: [{ text: 'Sale de ' }, { text: 'lib/pricing.ts', style: 'code' }, { text: '.' }] },
      { type: 'warning', content: plain('No se llamó al endpoint.') },
    ]);
  });

  it('corta tablas, código y archivos y dice cuántos quedan fuera', () => {
    const rows = Array.from({ length: 8 }, (_, i) => `| f${i} | ${i} |`).join('\n');
    const code = Array.from({ length: 13 }, (_, i) => `linea ${i}`).join('\n');
    const files = Array.from({ length: 5 }, (_, i) => `- app/f${i}.ts:${i + 1} — hace ${i}`).join('\n');
    const [table, block, , list] = parseAnswer(
      `| a | b |\n| - | - |\n${rows}\n\n\`\`\`ts\n${code}\n\`\`\`\n\n## Archivos\n\n${files}`,
    );
    expect(table).toMatchObject({ type: 'table', header: [plain('a'), plain('b')], more: 2 });
    expect(block).toMatchObject({ type: 'code', language: 'ts', more: 3 });
    expect(list).toMatchObject({ type: 'files', more: 1 });
    expect(list.type === 'files' && list.items[0]).toEqual({ file: 'app/f0.ts', line: 1, note: 'hace 0' });
  });

  it('las notas de los archivos no muestran acentos graves', () => {
    const [, list] = parseAnswer('## Archivos\n\n- `app/globals.css:25` — fuente del `body`');
    expect(list).toMatchObject({ items: [{ file: 'app/globals.css', line: 25, note: 'fuente del body' }] });
  });

  it('reconoce un endpoint', () => {
    expect(parseAnswer('```endpoint get /api/rates\n{ "nightly": 1 }\n```')).toEqual([
      { type: 'endpoint', method: 'GET', url: '/api/rates', excerpt: '{ "nightly": 1 }', more: 0 },
    ]);
  });

  it('una lista que no es de archivos sigue siendo lista', () => {
    expect(parseAnswer('## Archivos\n\n- no hay ninguno')[1]).toEqual({
      type: 'list',
      items: [plain('no hay ninguno')],
    });
    expect(parseAnswer('- uno')[0].type).toBe('list');
  });

  it('deja el HTML y lo mal escrito como texto, sin escapar dos veces', () => {
    const blocks = parseAnswer('<img src=x onerror=alert(1)>\n\nUsa a < b && c, sin | tabla');
    expect(blocks).toEqual([
      { type: 'text', content: plain('<img src=x onerror=alert(1)>') },
      { type: 'text', content: plain('Usa a < b && c, sin | tabla') },
    ]);
  });
});
