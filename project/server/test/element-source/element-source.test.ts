import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isLocalOrigin } from '../../src/http/isLocalOrigin';
import { ElementSourceService } from '../../src/element-source/element-source.service';
import { startServer } from '../../src/startServer';

let root: string;

const write = (path: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), 'export {};\n');
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'pickprompt-source-'));
  write('app/components/Card.tsx');
  write('apps/a/src/main.jsx');
  write('apps/b/src/main.jsx');
  write('node_modules/lib/index.js');
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('ElementSourceService', () => {
  const service = () => new ElementSourceService(root, fetch, isLocalOrigin);

  it('salta las librerías y devuelve el primer archivo del proyecto', async () => {
    const found = await service().locate([
      { component: 'Primitive', location: { file: join(root, 'node_modules/lib/index.js'), line: 4 } },
      { component: 'Card', location: { file: join(root, 'app/components/Card.tsx'), line: 2 } },
    ]);
    expect(found).toEqual({ file: 'app/components/Card.tsx', line: 2, component: 'Card', precision: 'line' });
  });

  it('reconoce una librería aunque la ruta sea relativa', async () => {
    const found = await service().locate([
      { component: 'Primitive', location: { file: 'node_modules/lib/index.js', line: 4 } },
      { component: 'Card', location: { file: 'app/components/Card.tsx', line: 2 } },
    ]);
    expect(found?.component).toBe('Card');
  });

  it('no traduce el código compilado de una librería', async () => {
    const fetchFn = vi.fn();
    const found = await new ElementSourceService(root, fetchFn, isLocalOrigin).locate(
      [{ component: 'Primitive', stack: 'at P (webpack-internal:///(app)/./node_modules/lib/index.mjs:48:86)' }],
      'http://localhost:3000',
    );
    expect(found).toEqual({ component: 'Primitive', precision: 'component' });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('declara la precisión cuando no hay línea o el archivo es ambiguo', async () => {
    expect(await service().locate([{ component: 'Card', location: { file: 'components/Card.tsx' } }])).toMatchObject({
      precision: 'file',
    });
    expect(await service().locate([{ component: 'App', location: { file: 'src/main.jsx', line: 1 } }])).toEqual({
      component: 'App',
      precision: 'component',
    });
  });

  it('sin datos útiles queda el componente, o nada', async () => {
    expect(await service().locate([{ component: 'Card', stack: 'sin posición' }])).toEqual({
      component: 'Card',
      precision: 'component',
    });
    expect(await service().locate([{ stack: 'at x (http://example.com/a.js:1:1)' }])).toBeUndefined();
  });

  it('deja de esperar al cumplirse el plazo y queda el componente', async () => {
    const hanging: typeof fetch = (_url, init) =>
      new Promise((_resolve, reject) => init!.signal!.addEventListener('abort', () => reject(new Error('timeout'))));
    const service = new ElementSourceService(root, hanging, isLocalOrigin, 50);
    const stack = 'at Card (http://localhost:3000/a.js:1:1)';
    expect(await service.locate([{ component: 'Card', stack }])).toEqual({ component: 'Card', precision: 'component' });
  });
});

describe('POST /locate', () => {
  it('exige token, valida la entrada y responde con la ubicación', async () => {
    const server = await startServer({ cwd: root, port: 0 });
    const post = (body: unknown, token = server.token) =>
      fetch(`http://localhost:${server.port}/locate`, {
        method: 'POST',
        headers: { 'x-pickprompt-token': token, 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
    const frames = [{ location: { file: join(root, 'app/components/Card.tsx'), line: 2 } }];
    expect((await post({ frames }, 'otro')).status).toBe(401);
    expect((await post({ frames: [] })).status).toBe(400);
    expect(await (await post({ frames })).json()).toEqual({
      source: { file: 'app/components/Card.tsx', line: 2, precision: 'line' },
    });
    await server.close();
  });
});
