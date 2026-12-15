import { expect, it } from 'vitest';

import { recoverInflight } from '../../../src/lib/connection/recoverInflight';
import type { ServerMessage } from '@pickprompt/common/serverMessage';

const run = async (events: Record<string, unknown>) => {
  const emitted: ServerMessage[] = [];
  await recoverInflight({ getEvent: async id => events[id] as never }, Object.keys(events), message =>
    emitted.push(message),
  );
  return emitted;
};

it('emite la respuesta de un evento que se respondió durante el corte', async () => {
  expect(await run({ a: { id: 'a', state: 'done', message: 'listo' } })).toEqual([
    { type: 'reply', id: 'a', status: 'done', message: 'listo' },
  ]);
});

it('marca interrumpido lo que el servidor ya no conoce o dio por perdido', async () => {
  expect(await run({ b: undefined, d: { id: 'd', state: 'interrupted' } })).toEqual([
    { type: 'interrupted', id: 'b' },
    { type: 'interrupted', id: 'd' },
  ]);
});

it('no emite nada mientras el evento sigue en curso', async () => {
  expect(await run({ c: { id: 'c', state: 'delivered' } })).toEqual([]);
});
