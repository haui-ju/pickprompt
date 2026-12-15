import type { LogEntry } from '@pickprompt/common/logLimits';
import { describe, expect, it, vi } from 'vitest';

import { captureConsole } from '../../../src/lib/logs/captureConsole';

const setup = () => {
  const target = { log: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } as unknown as Console;
  const original = target.error;
  const logs: LogEntry[] = [];
  captureConsole(target, logs);
  return { target, original, logs };
};

describe('captureConsole', () => {
  it('guarda el mensaje con su nivel y sigue escribiendo en la consola', () => {
    const { target, original, logs } = setup();
    target.error('app:', 'falló', 3);
    expect(logs).toEqual([{ level: 'error', text: 'app: falló 3' }]);
    expect(original).toHaveBeenCalledWith('app:', 'falló', 3);
  });

  it('da formato a objetos y errores', () => {
    const { target, logs } = setup();
    target.log({ a: 1 });
    target.warn(new Error('roto'));
    expect(logs[0].text).toBe('{"a":1}');
    expect(logs[1].text).toContain('roto');
  });

  it('no falla con referencias circulares', () => {
    const { target, logs } = setup();
    const loop: Record<string, unknown> = {};
    loop.self = loop;
    target.log(loop);
    expect(logs).toHaveLength(1);
  });

  it('acota la memoria a las últimas 200 entradas y el texto a 500 caracteres', () => {
    const { target, logs } = setup();
    for (let index = 0; index < 205; index++) target.log(index === 204 ? 'x'.repeat(900) : `m${index}`);
    expect(logs).toHaveLength(200);
    expect(logs[0].text).toBe('m5');
    expect(logs.at(-1)?.text).toHaveLength(500);
  });
});
