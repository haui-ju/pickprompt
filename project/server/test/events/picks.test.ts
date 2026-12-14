import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { startServer } from '../../src/startServer';
import { TemplatesService } from '../../src/templates/templates.service';

type Server = Awaited<ReturnType<typeof startServer>>;

let cwd: string;
let server: Server | undefined;

const call = async (path: string, body?: unknown) => {
  const response = await fetch(`http://localhost:${server!.port}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'x-pickprompt-token': server!.token, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: await response.json() };
};

const pick = (prompt: string, template?: string) => ({
  prompt,
  template,
  element: { tag: 'p', selector: `#${prompt}` },
});

const sendPicks = async (picks = [pick('uno'), pick('dos'), pick('tres')]) => {
  const { body } = await call('/events', { prompt: '1. uno\n2. dos\n3. tres', picks });
  return body.id as string;
};

const answer = async (id: string, block: string, status = 'done') => {
  await call(`/events/${id}/reply`, { status, message: `Listo\n\n\`\`\`picks\n${block}\n\`\`\`` });
  return (await call(`/events/${id}`)).body;
};

const historyDir = () => join(cwd, '.pickprompt/history', readdirSync(join(cwd, '.pickprompt/history'))[0]);

beforeEach(async () => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-picks-'));
  mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
  writeFileSync(join(cwd, '.pickprompt/config.yaml'), 'deliverQueued: true\n');
  server = await startServer({ cwd, port: 0 });
});

afterEach(async () => {
  await server?.close();
  rmSync(cwd, { recursive: true, force: true });
});

describe('envío con varios picks', () => {
  it('con un mensaje común los picks viajan sin texto propio y el historial los lista', async () => {
    const bare = { element: { tag: 'p', selector: '#a' } };
    const created = await call('/events', { prompt: 'hazlos más grandes', picks: [bare, bare] });
    expect(created.status).toBe(201);
    const { body } = await call(`/events/${created.body.id}`);
    expect(body.prompt).toBe('hazlos más grandes');
    expect(body.picks).toHaveLength(2);
    const markdown = readFileSync(join(historyDir(), 'entry.md'), 'utf8');
    expect(markdown).toContain('# 2 picks');
    expect(markdown).toContain('1. [standard]');
  });

  it('con un mensaje común y un tipo por pick conserva el tipo y la posición de cada uno', async () => {
    const bare = (template: string, position?: string) => ({
      template,
      position,
      element: { tag: 'p', selector: '#a' },
    });
    const created = await call('/events', {
      prompt: 'añade un icono',
      picks: [bare('ask'), bare('insert', 'right')],
    });
    expect(created.status).toBe(201);
    const { body } = await call(`/events/${created.body.id}`);
    expect(body.prompt).toBe('añade un icono');
    expect(body.picks.map((item: { template: string; position?: string }) => [item.template, item.position])).toEqual([
      ['ask', undefined],
      ['insert', 'right'],
    ]);
  });

  it('guarda los picks en un solo evento, con el tipo por defecto en los que no lo traen', async () => {
    const id = await sendPicks([pick('uno'), pick('dos', 'insert')]);
    const { body } = await call(`/events/${id}`);
    expect(body.picks.map((item: { template: string }) => item.template)).toEqual(['standard', 'insert']);
    expect(body.template).toBe('standard');
  });

  it('rechaza un solo pick y más de 12', async () => {
    expect((await call('/events', { prompt: 'x', picks: [pick('a')] })).status).toBe(400);
    const many = Array.from({ length: 13 }, (_, index) => pick(`p${index}`));
    expect((await call('/events', { prompt: 'x', picks: many })).status).toBe(400);
  });

  it('todos hechos: done, con el resultado de cada pick y sin el bloque en el mensaje', async () => {
    const event = await answer(await sendPicks(), '1 done | a\n2 done | b\n3 done | c');
    expect(event.state).toBe('done');
    expect(event.pickResults).toHaveLength(3);
    expect(event.message).toBe('Listo');
  });

  it('unos bien y otros mal: partial', async () => {
    const event = await answer(await sendPicks(), '1 done | a\n2 error | no está\n3 done | c');
    expect(event.state).toBe('partial');
    expect(event.pickResults[1]).toEqual({ index: 2, status: 'error', message: 'no está' });
  });

  it('todos con error: error', async () => {
    expect((await answer(await sendPicks(), '1 error\n2 error\n3 error')).state).toBe('error');
  });

  it('sin bloque respeta el estado de Claude', async () => {
    const id = await sendPicks();
    await call(`/events/${id}/reply`, { status: 'done', message: 'Todo listo' });
    const { body } = await call(`/events/${id}`);
    expect(body.state).toBe('done');
    expect(body.pickResults).toEqual([]);
  });

  it('el historial guarda una entrada con los tres picks y su estado', async () => {
    await answer(await sendPicks(), '1 done | a\n2 error | no está\n3 done | c');
    expect(readdirSync(join(cwd, '.pickprompt/history'))).toHaveLength(1);
    const entry = JSON.parse(readFileSync(join(historyDir(), 'entry.json'), 'utf8'));
    expect(entry.state).toBe('partial');
    expect(entry.picks.map((item: { index: number; status: string }) => [item.index, item.status])).toEqual([
      [1, 'done'],
      [2, 'error'],
      [3, 'done'],
    ]);
    const markdown = readFileSync(join(historyDir(), 'entry.md'), 'utf8');
    expect(markdown).toContain('# 3 picks');
    expect(markdown).toContain('1. **uno** [standard]');
    expect(markdown).toContain('2. **dos** [standard] · error — no está');
  });
});

describe('estilos computados', () => {
  it('el evento conserva element.styles, también en cada pick', async () => {
    const styles = { color: 'rgb(255, 0, 0)', 'font-size': '16px' };
    const single = await call('/events', { prompt: 'x', element: { tag: 'p', styles } });
    expect((await call(`/events/${single.body.id}`)).body.element.styles).toEqual(styles);
    const many = [{ ...pick('a'), element: { tag: 'p', styles } }, pick('b')];
    const { body } = await call('/events', { prompt: 'x', picks: many });
    expect((await call(`/events/${body.id}`)).body.picks[0].element.styles).toEqual(styles);
  });
});

describe('reglas y modelo de un envío con picks', () => {
  const write = (name: string, fields: string) => {
    mkdirSync(join(cwd, '.pickprompt/templates'), { recursive: true });
    writeFileSync(
      join(cwd, '.pickprompt/templates', `${name}.md`),
      `---\nname: ${name}\n${fields}\n---\nreglas de ${name}\n`,
    );
  };

  it('junta las comunes una vez y las de cada tipo con su número de pick', () => {
    write('a', '');
    write('b', '');
    writeFileSync(join(cwd, '.pickprompt/templates/common.md'), 'comunes');
    const rules = new TemplatesService(cwd).rulesForEvent({
      template: 'a',
      picks: [pick('x', 'a'), pick('y', 'b'), pick('z', 'a')],
    });
    expect(rules.match(/comunes/g)).toHaveLength(1);
    expect(rules).toContain('Pick 1 (a):\nreglas de a');
    expect(rules).toContain('Pick 2 (b):\nreglas de b');
    expect(rules).toContain('Pick 3 (a):\nreglas de a');
  });

  it('pasa el modelo solo si todos los tipos usan el mismo', () => {
    write('a', 'model: haiku');
    write('b', 'model: haiku');
    write('c', '');
    const templates = new TemplatesService(cwd);
    expect(templates.modelForEvent({ template: 'a', picks: [pick('x', 'a'), pick('y', 'b')] })).toBe('haiku');
    expect(templates.modelForEvent({ template: 'a', picks: [pick('x', 'a'), pick('y', 'c')] })).toBeUndefined();
  });
});
