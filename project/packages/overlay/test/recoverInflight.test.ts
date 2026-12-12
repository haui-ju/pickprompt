import { expect, it } from 'vitest';

import { RESTART_MESSAGE, recoverInflight } from '../src/connection/recoverInflight';
import type { ServerMessage } from '../src/connection/protocol';

const run = async (events: Record<string, unknown>) => {
  const emitted: ServerMessage[] = [];
  await recoverInflight(
    { getEvent: async id => events[id] as never },
    Object.keys(events),
    message => emitted.push(message),
  );
  return emitted;
};

it('emite la respuesta de un evento que se respondió durante el corte', async () => {
  expect(await run({ a: { id: 'a', state: 'done', message: 'listo' } })).toEqual([
    { type: 'reply', id: 'a', status: 'done', message: 'listo' },
  ]);
});

it('marca error "servidor reiniciado" si el evento ya no existe', async () => {
  expect(await run({ b: undefined })).toEqual([{ type: 'reply', id: 'b', status: 'error', message: RESTART_MESSAGE }]);
});

it('no emite nada mientras el evento sigue en curso', async () => {
  expect(await run({ c: { id: 'c', state: 'delivered' } })).toEqual([]);
});
