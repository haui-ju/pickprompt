import { MAX_LOGS, type LogEntry } from '@pickprompt/common/logLimits';
import { describe, expect, it } from 'vitest';

import { filterLogs } from '../../../src/lib/logs/filterLogs';

const entry = (text: string): LogEntry => ({ level: 'log', text });

describe('filterLogs', () => {
  it('deja solo los mensajes que empiezan con el prefijo', () => {
    const entries = [entry('app: a'), entry('otro: b'), entry('app: c')];
    expect(filterLogs(entries, 'app:').map(item => item.text)).toEqual(['app: a', 'app: c']);
  });

  it('con el prefijo vacío deja todos', () => {
    expect(filterLogs([entry('a'), entry('b')], '')).toHaveLength(2);
  });

  it('se queda con los últimos cuando son demasiados', () => {
    const entries = Array.from({ length: MAX_LOGS + 5 }, (_, index) => entry(`m${index}`));
    const kept = filterLogs(entries, '');
    expect(kept).toHaveLength(MAX_LOGS);
    expect(kept.at(-1)?.text).toBe(`m${MAX_LOGS + 4}`);
  });
});
