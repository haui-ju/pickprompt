import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { startServer } from '../../src/startServer';

type Server = Awaited<ReturnType<typeof startServer>>;

let cwd: string;
let server: Server | undefined;

const call = async (path: string, body?: unknown) => {
  const response = await fetch(`http://localhost:${server!.port}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'x-pickprompt-token': server!.token, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  return { status: response.status, body: text.startsWith('{') ? JSON.parse(text) : text };
};

const base64 = (text: string) => Buffer.from(text).toString('base64');

const png = { name: 'captura.png', mime: 'image/png', data: base64('PNG-DATOS') };
const json = { name: 'datos.json', mime: 'application/json', data: base64('{"a":1}') };

const historyDir = () => join(cwd, '.pickprompt/history', readdirSync(join(cwd, '.pickprompt/history'))[0]);

beforeEach(async () => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-attach-'));
  mkdirSync(join(cwd, '.pickprompt'), { recursive: true });
  writeFileSync(join(cwd, '.pickprompt/config.yaml'), 'deliverQueued: true\n');
  server = await startServer({ cwd, port: 0 });
});

afterEach(async () => {
  await server?.close();
  rmSync(cwd, { recursive: true, force: true });
});

describe('adjuntos', () => {
  it('guarda la imagen en images/ y el archivo en files/, y el evento lista sus rutas sin datos', async () => {
    const { body } = await call('/events', { prompt: 'x', attachments: [png, json] });
    const event = (await call(`/events/${body.id}`)).body;
    expect(event.attachments).toEqual([
      expect.objectContaining({ name: 'captura.png', kind: 'image' }),
      expect.objectContaining({ name: 'datos.json', kind: 'file' }),
    ]);
    expect(JSON.stringify(event)).not.toContain(png.data);
    const [image, file] = event.attachments.map((item: { path: string }) => join(cwd, item.path));
    expect(readFileSync(image, 'utf8')).toBe('PNG-DATOS');
    expect(readFileSync(file, 'utf8')).toBe('{"a":1}');
    expect(image).toContain(join(historyDir(), 'images'));
    expect(file).toContain(join(historyDir(), 'files'));
  });

  it('sanea un nombre con ruta y no sale de la carpeta de la entrada', async () => {
    const evil = { name: '../../etc/pass wd.txt', mime: 'text/plain', data: base64('x') };
    const { body } = await call('/events', { prompt: 'x', attachments: [evil] });
    const [saved] = (await call(`/events/${body.id}`)).body.attachments;
    expect(saved.path.startsWith(historyDir().replace(`${cwd}/`, ''))).toBe(true);
    expect(saved.path).toMatch(/files\/1-pass_wd\.txt$/);
    expect(existsSync(join(cwd, 'etc'))).toBe(false);
  });

  it('un adjunto de un pick lleva su número en el nombre y en el evento', async () => {
    const picks = [
      { prompt: 'a', element: { tag: 'p' } },
      { prompt: 'b', element: { tag: 'p' } },
    ];
    const { body } = await call('/events', { prompt: 'x', picks, attachments: [{ ...png, pick: 2 }] });
    const [saved] = (await call(`/events/${body.id}`)).body.attachments;
    expect(saved).toMatchObject({ pick: 2 });
    expect(saved.path).toMatch(/images\/pick2-1-captura\.png$/);
  });

  it('entry.json y entry.md listan los adjuntos y quedan en la misma carpeta', async () => {
    await call('/events', { prompt: 'x', attachments: [png] });
    const entry = JSON.parse(readFileSync(join(historyDir(), 'entry.json'), 'utf8'));
    expect(entry.attachments).toHaveLength(1);
    expect(readFileSync(join(historyDir(), 'entry.md'), 'utf8')).toMatch(/- Adjunto: .*images\/1-captura\.png/);
    expect(readdirSync(join(cwd, '.pickprompt/history'))).toHaveLength(1);
  });

  it('una continuación guarda en la carpeta de su entrada original', async () => {
    const first = (await call('/events', { prompt: 'x', attachments: [png] })).body.id;
    await call(`/events/${first}/reply`, { status: 'question', message: 'q' });
    await call('/events', { prompt: 'sí', replyTo: first, attachments: [json] });
    expect(readdirSync(join(cwd, '.pickprompt/history'))).toHaveLength(1);
    expect(readdirSync(join(historyDir(), 'files'))).toEqual(['1-datos.json']);
    expect(JSON.parse(readFileSync(join(historyDir(), 'entry.json'), 'utf8')).attachments).toHaveLength(2);
  });

  it('rechaza más de 5 adjuntos y uno de más de 5 MB', async () => {
    const six = Array.from({ length: 6 }, () => png);
    expect((await call('/events', { prompt: 'x', attachments: six })).status).toBe(400);
    const big = { ...png, data: 'A'.repeat(7_000_000) };
    expect((await call('/events', { prompt: 'x', attachments: [big] })).status).toBe(400);
  });

  it('sin adjuntos el evento no los lista', async () => {
    const { body } = await call('/events', { prompt: 'x' });
    expect((await call(`/events/${body.id}`)).body.attachments).toBeUndefined();
  });

  it('sirve /capture.js desde la carpeta del overlay', async () => {
    const bundle = join(cwd, 'dist');
    mkdirSync(bundle);
    writeFileSync(join(bundle, 'overlay.js'), '');
    writeFileSync(join(bundle, 'capture.js'), 'window.x=1');
    await server?.close();
    server = await startServer({ cwd, port: 0, overlayFile: join(bundle, 'overlay.js') });
    expect(await call('/capture.js')).toMatchObject({ status: 200, body: 'window.x=1' });
    writeFileSync(join(bundle, 'selection.js'), 'window.y=1');
    expect(await call('/selection.js')).toMatchObject({ status: 200, body: 'window.y=1' });
    writeFileSync(join(bundle, 'pause.js'), 'window.z=1');
    expect(await call('/pause.js')).toMatchObject({ status: 200, body: 'window.z=1' });
    writeFileSync(join(bundle, 'markdown.js'), 'window.w=1');
    expect(await call('/markdown.js')).toMatchObject({ status: 200, body: 'window.w=1' });
  });
});
