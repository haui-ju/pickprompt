import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { buildSnippet } from '../../src/init/buildSnippet';
import { ignorePickpromptFiles } from '../../src/init/ignorePickpromptFiles';
import { init } from '../../src/init/init';
import { parseCondition } from '../../src/init/parseCondition';

const LAYOUT = `export default function Layout({ children }) {
  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
`;
const TAG = buildSnippet(undefined, 4300);
const IGNORED = '.pickprompt/session.json\n.pickprompt/history/\n.pickprompt/hooks.log\n';

let root: string;

const write = (path: string, content: string) => {
  mkdirSync(join(root, path, '..'), { recursive: true });
  writeFileSync(join(root, path), content);
};
const read = (path: string) => readFileSync(join(root, path), 'utf8');

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'pickprompt-init-'));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('init', () => {
  it('inserta la línea, crea config.yaml e ignora los archivos propios', () => {
    write('app/layout.tsx', LAYOUT);
    expect(init(root).changed).toEqual([
      'app/layout.tsx',
      '.pickprompt/config.yaml',
      '.pickprompt/shortcuts.yaml',
      '.pickprompt/templates/',
      '.gitignore',
    ]);
    expect(read('app/layout.tsx')).toContain(`<body>{children}${TAG}</body>`);
    expect(read('.pickprompt/config.yaml')).toContain('port: 4300');
    expect(read('.gitignore')).toBe(IGNORED);
    expect(read('.pickprompt/templates/ask.md')).toContain('name: Preguntar');
  });

  it('usa el puerto, los orígenes y la condición indicados', () => {
    write('app/layout.tsx', LAYOUT);
    init(root, { port: 4302, origins: ['http://mi-app.test:8080'], condition: parseCondition('APP_ENV=local') });
    expect(read('app/layout.tsx')).toContain(
      '{process.env.APP_ENV === "local" && <script async src="http://localhost:4302/overlay.js" />}',
    );
    expect(read('.pickprompt/config.yaml')).toContain('http://mi-app.test:8080');
  });

  it('rechaza una condición mal escrita', () => {
    expect(() => parseCondition('APP_ENV')).toThrow('NOMBRE=valor');
    expect(() => parseCondition('a b=c')).toThrow('NOMBRE=valor');
  });

  it('respeta la sangría cuando </body> está en su propia línea', () => {
    write('app/layout.tsx', '<body>\n        {children}\n      </body>\n');
    init(root);
    expect(read('app/layout.tsx')).toBe(`<body>\n        {children}\n        ${TAG}\n      </body>\n`);
  });

  it('no cambia nada la segunda vez', () => {
    write('app/layout.tsx', LAYOUT);
    init(root);
    const first = read('app/layout.tsx');
    expect(init(root).changed).toEqual([]);
    expect(read('app/layout.tsx')).toBe(first);
  });

  it('usa src/app/layout.tsx y actúa sobre la carpeta indicada', () => {
    write('apps/web/src/app/layout.tsx', LAYOUT);
    expect(init(join(root, 'apps/web')).changed).toContain('src/app/layout.tsx');
    expect(read('apps/web/.gitignore')).toBe(IGNORED);
  });

  it('con manual no toca el layout y devuelve la línea', () => {
    write('app/layout.tsx', LAYOUT);
    expect(init(root, { manual: true })).toEqual({
      changed: ['.pickprompt/config.yaml', '.pickprompt/shortcuts.yaml', '.pickprompt/templates/', '.gitignore'],
      tag: TAG,
      place: 'Añade esta línea dentro de <body> en tu layout',
    });
    expect(read('app/layout.tsx')).toBe(LAYOUT);
  });

  it('sin layout muestra la línea y no escribe nada', () => {
    expect(() => init(root)).toThrow(TAG);
    expect(() => read('.gitignore')).toThrow();
  });

  it('sin body no modifica ningún archivo', () => {
    write('app/layout.tsx', 'export default ({ children }) => children;\n');
    expect(() => init(root)).toThrow(TAG);
    expect(read('app/layout.tsx')).toBe('export default ({ children }) => children;\n');
    expect(() => read('.gitignore')).toThrow();
  });

  it('avisa en qué carpeta abrir la sesión cuando la app está en un monorepo', () => {
    write('pnpm-workspace.yaml', 'packages:\n  - apps/*\n');
    write('apps/shell/app/layout.tsx', LAYOUT);
    expect(init(join(root, 'apps/shell')).sessionHint).toBe('Abre la sesión de Claude Code en apps/shell');
  });

  it('no avisa cuando la app no está en un monorepo', () => {
    write('app/layout.tsx', LAYOUT);
    expect(init(root).sessionHint).toBeUndefined();
  });
});

describe('ignorePickpromptFiles', () => {
  it('añade las tres entradas', () => {
    expect(ignorePickpromptFiles('node_modules')).toBe(`node_modules\n${IGNORED}`);
  });

  it.each(['.pickprompt', '.pickprompt/', '/.pickprompt/'])('sustituye la línea antigua %s', entry => {
    expect(ignorePickpromptFiles(`node_modules\n${entry}\n`)).toBe(`node_modules\n${IGNORED}`);
  });

  it('no cambia nada si ya están', () => {
    expect(ignorePickpromptFiles(IGNORED)).toBeUndefined();
  });
});
