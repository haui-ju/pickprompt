import { afterEach, describe, expect, it } from 'vitest';

import { bridge } from '../../../src/commands/bridge/bridge';
import { buildAgentInput } from '../../../src/commands/bridge/buildAgentInput';

import { setup, until } from '../../setup';

type Env = Awaited<ReturnType<typeof setup>>;
let env: Env;
let controller: AbortController;

const listen = async (script: string) => {
  env = await setup();
  controller = new AbortController();
  const lines: string[] = [];
  void bridge({
    cwd: env.cwd,
    command: [process.execPath, '-e', script],
    out: line => lines.push(line),
    signal: controller.signal,
  });
  await until(async () => (await (await env.api('/health')).json()).agentConnected);
  return lines;
};

const send = async (prompt: string, extra: object = {}) =>
  (await (await env.api('/events', { prompt, ...extra })).json()).id as string;
const eventOf = async (id: string) => (await env.api(`/events/${id}`)).json();
const finished = (id: string) =>
  until(async () => ['done', 'error', 'answer', 'question'].includes((await eventOf(id)).state));

const ECHO =
  'let t="";process.stdin.on("data",d=>t+=d).on("end",()=>console.log("hecho: "+JSON.parse(t.split("## Pedido")[1]).prompt))';

afterEach(async () => {
  controller?.abort();
  await env.cleanup();
});

describe('bridge', () => {
  it('ejecuta el agente con cada pedido y envía su salida', async () => {
    await listen(ECHO);
    const first = await send('uno');
    const second = await send('dos');
    await finished(second);
    expect(await eventOf(first)).toMatchObject({ state: 'done', message: 'hecho: uno' });
    expect(await eventOf(second)).toMatchObject({ state: 'done', message: 'hecho: dos' });
  });

  it('si el agente falla responde error y sigue escuchando', async () => {
    await listen('console.error("sin permiso");process.exit(2)');
    const id = await send('uno');
    await finished(id);
    expect(await eventOf(id)).toMatchObject({ state: 'error', message: 'sin permiso' });
    const next = await send('dos');
    await finished(next);
  });

  it('las preguntas se responden como answer', async () => {
    await listen('console.log("es un botón")');
    const id = await send('qué es', { template: 'ask' });
    await finished(id);
    expect((await eventOf(id)).state).toBe('answer');
  });

  it('si ya estaba respondido lo dice y no lo cambia', async () => {
    const lines = await listen('setTimeout(()=>console.log("tarde"),300)');
    const id = await send('uno');
    await until(() => lines.length === 1);
    await env.api(`/events/${id}/reply`, { status: 'done', message: 'antes' });
    await until(() => lines.length === 2);
    expect(lines[1]).toContain('no se envió la respuesta');
    expect((await eventOf(id)).message).toBe('antes');
  });

  it('sin comando dice cómo se usa', async () => {
    env = await setup();
    await expect(bridge({ cwd: env.cwd, command: [], out: () => {} })).rejects.toThrow('pickprompt bridge --');
  });
});

describe('entrada del agente', () => {
  it('separa las reglas del evento', () => {
    const input = buildAgentInput({ id: 'a', template: 'standard', rules: 'Haz el cambio', prompt: 'x' });
    expect(input).toContain('## Reglas\n\nHaz el cambio');
    expect(input.split('## Pedido')[1]).not.toContain('Haz el cambio');
  });
});
