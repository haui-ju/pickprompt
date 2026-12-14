import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { poll } from '../../../src/commands/poll/poll';

import { setup, until } from '../../setup';

type Env = Awaited<ReturnType<typeof setup>>;
let env: Env;
const controllers: AbortController[] = [];

const start = (options: Partial<Parameters<typeof poll>[0]> = {}) => {
  const lines: string[] = [];
  const controller = new AbortController();
  controllers.push(controller);
  const done = poll({
    cwd: env.cwd,
    out: line => lines.push(line),
    signal: controller.signal,
    backoffMs: 10,
    ...options,
  });
  return { lines, controller, done };
};

const stateOf = async (id: string) => (await (await env.api(`/events/${id}`)).json()).state;

afterEach(async () => {
  controllers.splice(0).forEach(controller => controller.abort());
  await env.cleanup();
});

describe('poll', () => {
  it('no imprime nada mientras no hay eventos', async () => {
    env = await setup();
    const { lines } = start();
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    await new Promise(resolve => setTimeout(resolve, 300));
    expect(lines).toEqual([]);
  });

  it('imprime una línea JSON por evento y lo marca delivered', async () => {
    env = await setup();
    const { lines } = start();
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    const { id } = await (await env.api('/events', { prompt: 'di hola', element: { tag: 'h1' } })).json();
    await until(() => lines.length === 1);
    const event = { type: 'prompt', id, prompt: 'di hola', template: 'standard', element: { tag: 'h1' } };
    expect(JSON.parse(lines[0])).toEqual({ ...event, rules: expect.stringContaining('Haz el cambio') });
    await until(async () => (await stateOf(id)) === 'delivered');
  });

  it('imprime los picks y los adjuntos guardados del evento', async () => {
    env = await setup();
    const { lines } = start();
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    const picks = [
      { prompt: 'uno', template: 'standard', element: { tag: 'h1' } },
      { prompt: 'dos', template: 'ask', element: { tag: 'p' } },
    ];
    const attachments = [{ name: 'a.json', mime: 'application/json', data: btoa('{}'), pick: 2 }];
    await env.api('/events', { prompt: '1. uno\n2. dos', picks, attachments });
    await until(() => lines.length === 1);
    const event = JSON.parse(lines[0]);
    expect(event.picks).toEqual(picks);
    expect(event.attachments).toEqual([
      { name: 'a.json', kind: 'file', path: expect.stringMatching(/files\/pick2-1-a\.json$/), pick: 2 },
    ]);
  });

  it('imprime los logs del navegador adjuntos al evento', async () => {
    env = await setup();
    const { lines } = start();
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    const logs = [{ level: 'log', text: 'app: cargó' }];
    await env.api('/events', { prompt: 'mira los logs', element: { tag: 'img' }, logs });
    await until(() => lines.length === 1);
    expect(JSON.parse(lines[0]).logs).toEqual(logs);
  });

  it('imprime el texto, las clases y la ubicación del elemento', async () => {
    env = await setup();
    const { lines } = start();
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    const element = {
      tag: 'button',
      text: 'Guardar',
      classes: ['primary'],
      source: { file: 'app/SaveButton.tsx', line: 12, component: 'SaveButton', precision: 'line' },
    };
    await env.api('/events', { prompt: 'ponlo rojo', element });
    await until(() => lines.length === 1);
    expect(JSON.parse(lines[0]).element).toEqual(element);
  });

  it('imprime el modo y la pregunta a la que sigue', async () => {
    env = await setup();
    const { lines } = start();
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    await env.api('/events', { prompt: '¿y eso?', template: 'ask', page: '/rooms?id=5#precio', replyTo: 'anterior' });
    await until(() => lines.length === 1);
    expect(JSON.parse(lines[0])).toMatchObject({ template: 'ask', page: '/rooms', replyTo: 'anterior' });
    expect(JSON.parse(lines[0]).rules).toContain('No modifiques ningún archivo');
  });

  it('imprime la posición solo cuando se eligió', async () => {
    env = await setup();
    const { lines } = start();
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    await env.api('/events', { prompt: 'añade un badge', template: 'insert', position: 'right' });
    await until(() => lines.length === 1);
    await env.api('/events', { prompt: 'añade otro', template: 'insert' });
    const first = JSON.parse(lines[0]);
    expect(first.position).toBe('right');
    const { id } = first;
    await env.api(`/agent/ack/${id}`, {});
    await env.api(`/events/${id}/reply`, { status: 'done', message: 'ok' });
    await until(() => lines.length === 2);
    expect(JSON.parse(lines[1]).position).toBeUndefined();
  });

  it('imprime el modelo de la plantilla solo cuando lo define, leído en cada entrega', async () => {
    env = await setup();
    const template = (model: string) =>
      writeFileSync(
        join(env.cwd, '.pickprompt/templates/barata.md'),
        `---\nname: Barata\norder: 9\n${model}---\nCambia solo textos.\n`,
      );
    mkdirSync(join(env.cwd, '.pickprompt/templates'), { recursive: true });
    template('model: haiku\n');
    const { lines } = start();
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    const answerLast = async (count: number) => {
      const { id } = JSON.parse(lines[count - 1]);
      await env.api(`/events/${id}/reply`, { status: 'done', message: 'ok' });
    };
    await env.api('/events', { prompt: 'uno', template: 'barata' });
    await until(() => lines.length === 1);
    expect(JSON.parse(lines[0]).model).toBe('haiku');
    template('model: sonnet\n');
    await answerLast(1);
    await env.api('/events', { prompt: 'dos', template: 'barata' });
    await until(() => lines.length === 2);
    expect(JSON.parse(lines[1]).model).toBe('sonnet');
    await answerLast(2);
    await env.api('/events', { prompt: 'tres', template: 'standard' });
    await until(() => lines.length === 3);
    expect(JSON.parse(lines[2]).model).toBeUndefined();
    template('');
    await answerLast(3);
    await env.api('/events', { prompt: 'cuatro', template: 'barata' });
    await until(() => lines.length === 4);
    expect('model' in JSON.parse(lines[3])).toBe(false);
  });

  it('entrega en orden los eventos creados antes de conectar', async () => {
    env = await setup();
    const ids: string[] = [];
    for (const prompt of ['uno', 'dos', 'tres']) {
      ids.push((await (await env.api('/events', { prompt })).json()).id);
    }
    const { lines } = start();
    for (const [index, id] of ids.entries()) {
      await until(() => lines.length === index + 1);
      expect(JSON.parse(lines[index]).id).toBe(id);
      await env.api(`/events/${id}/reply`, { status: 'done' });
    }
  });

  it('un evento sin confirmar sigue pending y se reenvía al reconectar', async () => {
    env = await setup();
    const { id } = await (await env.api('/events', { prompt: 'sin ack' })).json();
    const raw = new AbortController();
    const res = await fetch(`http://127.0.0.1:${env.server.port}/agent/stream`, {
      headers: { 'x-pickprompt-token': env.server.token },
      signal: raw.signal,
    });
    const reader = res.body!.getReader();
    let text = '';
    while (!text.includes('event: prompt')) text += new TextDecoder().decode((await reader.read()).value);
    raw.abort();
    await until(async () => !(await (await env.api('/health')).json()).agentConnected);
    expect(await stateOf(id)).toBe('pending');
    const { lines } = start();
    await until(() => lines.length === 1);
    expect(JSON.parse(lines[0]).id).toBe(id);
  });

  it('se reconecta solo cuando el servidor reinicia y recibe los eventos nuevos', async () => {
    env = await setup();
    const { lines } = start();
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    await env.restart();
    await until(async () => (await (await env.api('/health')).json()).agentConnected, 8000);
    const first = (await (await env.api('/events', { prompt: 'a' })).json()).id;
    const second = (await (await env.api('/events', { prompt: 'b' })).json()).id;
    await until(() => lines.length === 1);
    await env.api(`/events/${first}/reply`, { status: 'done' });
    await until(() => lines.length === 2);
    expect(lines.map(line => JSON.parse(line).id)).toEqual([first, second]);
  });

  it('un segundo poll recibe agent_already_listening y devuelve 1', async () => {
    env = await setup();
    start();
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    const second = start();
    expect(await second.done).toBe(1);
    expect(second.lines.map(line => JSON.parse(line))).toEqual([{ type: 'error', code: 'agent_already_listening' }]);
  });

  it('--takeover reemplaza al oyente anterior', async () => {
    env = await setup();
    const first = start();
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    const second = start({ takeover: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    const { id } = await (await env.api('/events', { prompt: 'para el nuevo' })).json();
    await until(() => second.lines.length === 1);
    expect(JSON.parse(second.lines[0]).id).toBe(id);
    expect(await first.done).toBe(1);
    expect(first.lines.map(line => JSON.parse(line).code)).toEqual(['agent_already_listening']);
  });

  it('si pierde el servidor y no vuelve, lo dice y termina', async () => {
    env = await setup();
    const { lines, done } = start({ giveUpMs: 200 });
    await until(async () => (await (await env.api('/health')).json()).agentConnected);
    await env.server.close();
    expect(await done).toBe(1);
    expect(lines.map(line => JSON.parse(line))).toEqual([{ type: 'error', code: 'server_unavailable' }]);
  });

  it('sin servidor imprime server_unavailable y devuelve 1', async () => {
    env = await setup();
    await env.server.close();
    const { lines, done } = start();
    expect(await done).toBe(1);
    expect(JSON.parse(lines[0])).toEqual({ type: 'error', code: 'server_unavailable' });
    await env.restart();
  });
});
