import { afterEach, expect, it } from 'vitest';

import { CliError } from '../../../src/client/CliError';
import { reply } from '../../../src/commands/reply/reply';

import { setup } from '../../setup';

let env: Awaited<ReturnType<typeof setup>>;

afterEach(() => env.cleanup());

const create = async () => (await (await env.api('/events', { prompt: 'x' })).json()).id as string;

it('registra done con mensaje y se ve en GET /events/{id}', async () => {
  env = await setup();
  const id = await create();
  await reply(env.cwd, id, 'done', 'listo');
  expect(await (await env.api(`/events/${id}`)).json()).toMatchObject({ state: 'done', message: 'listo' });
});

it('falla en la segunda respuesta sin modificar el resultado', async () => {
  env = await setup();
  const id = await create();
  await reply(env.cwd, id, 'done', 'primero');
  await expect(reply(env.cwd, id, 'error', 'segundo')).rejects.toThrow('ya fue respondido');
  expect(await (await env.api(`/events/${id}`)).json()).toMatchObject({ state: 'done', message: 'primero' });
});

it('falla con un evento inexistente y con un estado inválido', async () => {
  env = await setup();
  await expect(reply(env.cwd, 'nope', 'done')).rejects.toThrow('no existe');
  await expect(reply(env.cwd, 'nope', 'quizas')).rejects.toThrow(CliError);
});

it('falla indicando cómo arrancar el servidor cuando está apagado', async () => {
  env = await setup();
  const id = await create();
  await env.server.close();
  await expect(reply(env.cwd, id, 'done')).rejects.toThrow('npx --no-install pickprompt serve');
  await env.restart();
});
