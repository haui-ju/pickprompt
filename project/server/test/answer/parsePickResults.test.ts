import { describe, expect, it } from 'vitest';

import { parsePickResults } from '../../src/answer/parsePickResults';
import { resolvePickStatus } from '../../src/answer/resolvePickStatus';

const reply = (block: string) => `Resumen\n\n\`\`\`picks\n${block}\n\`\`\`\n\n## Archivos\n\n- a.tsx:1 — x`;

describe('parsePickResults', () => {
  it('lee una línea por pick y quita el bloque del mensaje', () => {
    const { results, message } = parsePickResults(reply('1 done | Cambié el texto\n2 error | No lo encontré'));
    expect(results).toEqual([
      { index: 1, status: 'done', message: 'Cambié el texto' },
      { index: 2, status: 'error', message: 'No lo encontré' },
    ]);
    expect(message).toBe('Resumen\n\n## Archivos\n\n- a.tsx:1 — x');
  });

  it('acepta una línea sin texto y descarta las que no son válidas', () => {
    const { results } = parsePickResults(reply('1 done\nbasura\n2 quizás | x\n3 answer | Respuesta'));
    expect(results).toEqual([
      { index: 1, status: 'done', message: undefined },
      { index: 3, status: 'answer', message: 'Respuesta' },
    ]);
  });

  it('sin bloque deja el mensaje igual y no hay resultados', () => {
    expect(parsePickResults('Listo')).toEqual({ results: [], message: 'Listo' });
  });
});

describe('resolvePickStatus', () => {
  const result = (status: 'done' | 'error' | 'answer') => ({ index: 1, status });

  it('todos hechos es done, mezcla es partial y todos con error es error', () => {
    expect(resolvePickStatus('done', [result('done'), result('answer')])).toBe('done');
    expect(resolvePickStatus('done', [result('done'), result('error')])).toBe('partial');
    expect(resolvePickStatus('done', [result('error'), result('error')])).toBe('error');
  });

  it('sin resultados respeta el estado de Claude, y una pregunta sigue siéndolo', () => {
    expect(resolvePickStatus('error', [])).toBe('error');
    expect(resolvePickStatus('question', [result('done')])).toBe('question');
  });
});
