import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { check } from '../../src/check/check';
import { detect } from '../../src/commands/detect/detect';
import { init } from '../../src/init/init';
import { parseCondition } from '../../src/init/parseCondition';
import { detectPackageManager } from '../../src/project/detectPackageManager';
import { detectProject } from '../../src/project/detectProject';
import { remove } from '../../src/remove/remove';

const ENTRY = "import App from './App';\n\nrender(App);\n";
const HTML = '<body><script type="module" src="/src/boot.ts"></script></body>\n';
const DOCUMENT = 'export default () => (\n  <body>\n    <Main />\n  </body>\n);\n';

let root: string;

const write = (path: string, content: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
};
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const manifest = (dir: string, dependencies: string[], extra: object = {}) =>
  write(
    join(dir, 'package.json'),
    JSON.stringify({ devDependencies: Object.fromEntries(dependencies.map(name => [name, '1'])), ...extra }),
  );
const targets = () => detectProject(root).apps.map(app => [app.dir, app.target, app.file]);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'pickprompt-project-'));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('detección', () => {
  it.each([
    ['nuxt', ['nuxt', 'vite']],
    ['sveltekit', ['@sveltejs/kit', 'vite']],
    ['astro', ['astro', 'vite']],
    ['react-router', ['@react-router/dev', 'vite']],
    ['qwik', ['@builder.io/qwik', 'vite']],
    ['solidstart', ['@solidjs/start', 'vite']],
    ['gatsby', ['gatsby']],
    ['angular', ['@angular/core']],
    ['create-react-app', ['react-scripts', 'webpack']],
    ['vue-cli', ['@vue/cli-service', 'webpack']],
    ['parcel', ['parcel']],
    ['webpack', ['webpack']],
  ])('reconoce %s aunque traiga otro empaquetador', (target, dependencies) => {
    manifest('.', dependencies);
    expect(detectProject(root).apps.map(app => app.target)).toEqual([target]);
  });

  it('distingue los dos routers de Next por su archivo', () => {
    manifest('.', ['next']);
    write('pages/_document.tsx', DOCUMENT);
    expect(targets()).toEqual([['.', 'next-pages', 'pages/_document.tsx']]);
  });

  it('toma la entrada que declara index.html', () => {
    manifest('.', ['vite']);
    write('index.html', HTML);
    write('src/boot.ts', ENTRY);
    write('src/main.ts', ENTRY);
    expect(targets()).toEqual([['.', 'vite', 'src/boot.ts']]);
  });

  it('lista las apps de un workspace y deja fuera las librerías', () => {
    manifest('.', ['turbo'], { workspaces: ['apps/*', 'packages/*'] });
    manifest('apps/web', ['next']);
    write('apps/web/app/layout.tsx', DOCUMENT);
    manifest('apps/admin', ['vite']);
    write('apps/admin/src/main.tsx', ENTRY);
    manifest('packages/ui', ['react']);
    expect(targets()).toEqual([
      ['apps/admin', 'vite', 'src/main.tsx'],
      ['apps/web', 'next-app', 'app/layout.tsx'],
    ]);
    expect(() => init(root)).toThrow('apps/admin (Vite), apps/web (Next (App Router))');
  });

  it('en Nx usa los project.json y las dependencias de la raíz', () => {
    manifest('.', ['vite']);
    write('nx.json', '{}');
    write('apps/web/project.json', '{}');
    write('apps/web/src/main.ts', ENTRY);
    expect(targets()).toContainEqual(['apps/web', 'vite', 'src/main.ts']);
  });

  it('dice que no reconoce un proyecto desconocido', () => {
    const lines: string[] = [];
    detect(root, line => lines.push(line));
    expect(lines.at(-1)).toContain('No reconocí ninguna app');
  });
});

describe('gestor de paquetes', () => {
  it('sale del lockfile de la raíz', () => {
    write('yarn.lock', '');
    manifest('apps/web', ['vite']);
    expect(detectPackageManager(join(root, 'apps/web'))).toBe('yarn');
  });

  it('packageManager manda sobre el lockfile', () => {
    write('package-lock.json', '{}');
    manifest('.', [], { packageManager: 'pnpm@10.0.0' });
    expect(detectPackageManager(root)).toBe('pnpm');
  });
});

describe('app Vite', () => {
  const installed = (options: Parameters<typeof init>[1] = {}) => {
    manifest('.', ['vite', 'pickprompt']);
    write('src/main.tsx', ENTRY);
    return init(root, options);
  };

  it('añade una línea que solo corre en desarrollo, una sola vez', () => {
    expect(installed().changed).toContain('src/main.tsx');
    expect(read('src/main.tsx')).toContain('if (import.meta.env.DEV) document.head.append(');
    const first = read('src/main.tsx');
    expect(init(root).changed).toEqual([]);
    expect(read('src/main.tsx')).toBe(first);
  });

  it('check pasa y remove deja el archivo como estaba', () => {
    installed({ condition: parseCondition('VITE_ENV=local') });
    expect(check(root).ok).toBe(true);
    expect(check(root).lines[1]).toContain('VITE_ENV === "local"');
    remove(root);
    expect(read('src/main.tsx')).toBe(ENTRY);
  });

  it('reconoce la línea aunque un formateador la haya partido', () => {
    installed();
    const wrapped = read('src/main.tsx')
      .replace('document.head.append(', '\n  document.head.append(\n    ')
      .replace(
        "{ async: true, src: 'http://localhost:4300/overlay.js' }",
        '{\n async: true,\n src: "http://localhost:4300/overlay.js",\n }',
      );
    write('src/main.tsx', wrapped);
    expect(check(root).ok).toBe(true);
    remove(root);
    expect(read('src/main.tsx').trim()).toBe(ENTRY.trim());
  });
});

const PAGE = '<html>\n  <body>\n    <button>ok</button>\n  </body>\n</html>\n';

describe.each([
  ['nuxt', ['nuxt'], {}, 'plugins/pickprompt.client.ts', 'if (import.meta.dev)'],
  ['nuxt 4', ['nuxt'], { 'app/app.vue': '' }, 'app/plugins/pickprompt.client.ts', 'if (import.meta.dev)'],
  ['sveltekit', ['@sveltejs/kit'], {}, 'src/hooks.client.js', 'if (import.meta.env.DEV)'],
  [
    'sveltekit con hooks',
    ['@sveltejs/kit'],
    { 'src/hooks.client.ts': ENTRY },
    'src/hooks.client.ts',
    'if (import.meta.env.DEV)',
  ],
  ['astro', ['astro'], { 'src/layouts/Base.astro': PAGE }, 'src/layouts/Base.astro', '<script is:inline async'],
  ['react-router', ['@react-router/dev'], { 'app/root.tsx': PAGE }, 'app/root.tsx', '{import.meta.env.DEV && <script'],
  ['qwik', ['@builder.io/qwik'], { 'src/root.tsx': PAGE }, 'src/root.tsx', '{import.meta.env.DEV && <script'],
  [
    'solidstart',
    ['@solidjs/start'],
    { 'src/entry-client.tsx': ENTRY },
    'src/entry-client.tsx',
    'if (import.meta.env.DEV)',
  ],
  ['gatsby', ['gatsby'], {}, 'gatsby-browser.js', 'if (process.env.NODE_ENV'],
  [
    'angular',
    ['@angular/core'],
    { 'src/main.ts': ENTRY },
    'src/main.ts',
    "if (typeof ngDevMode === 'undefined' || ngDevMode)",
  ],
  ['create-react-app', ['react-scripts'], { 'src/index.js': ENTRY }, 'src/index.js', 'if (process.env.NODE_ENV'],
  ['vue-cli', ['@vue/cli-service'], { 'src/main.js': ENTRY }, 'src/main.js', 'if (process.env.NODE_ENV'],
  [
    'parcel',
    ['parcel'],
    { 'src/index.html': HTML, 'src/src/boot.ts': ENTRY },
    'src/src/boot.ts',
    'if (process.env.NODE_ENV',
  ],
  ['webpack', ['webpack'], { 'src/index.js': ENTRY }, 'src/index.js', 'if (process.env.NODE_ENV'],
  ['html', [], { 'index.html': PAGE }, 'index.html', "<script>if (['localhost', '127.0.0.1']"],
])('instalación en %s', (_, dependencies, files, entry, expected) => {
  const original = () => Object.entries(files).map(([path]) => [path, existsSync(join(root, path)) && read(path)]);

  it('init carga el overlay, check pasa y remove lo deja igual', () => {
    manifest('.', [...dependencies, 'pickprompt']);
    Object.entries(files).forEach(([path, content]) => write(path, content as string));
    const before = original();
    expect(init(root).changed).toContain(entry);
    expect(read(entry)).toContain(expected);
    expect(init(root).changed).toEqual([]);
    expect(check(root).ok).toBe(true);
    remove(root);
    expect(original()).toEqual(before);
    expect(existsSync(join(root, entry))).toBe(entry in files);
  });
});

describe('condición propia', () => {
  it('Angular no la admite y lo dice', () => {
    manifest('.', ['@angular/core']);
    write('src/main.ts', ENTRY);
    expect(() => init(root, { condition: parseCondition('APP=local') })).toThrow('no admite una condición propia');
  });
});
