import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { check } from '../../src/check/check';
import { init } from '../../src/init/init';

const LAYOUT = `export default function Layout({ children }) {
  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
`;
const OVERLAY_REFERENCE = '<script async src="http://localhost:4300/overlay.js" />';

let root: string;

const write = (path: string, content: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
};

const installed = (options: Parameters<typeof init>[1] = {}) => {
  write('package.json', JSON.stringify({ devDependencies: { pickprompt: 'github:haui-ju/pickprompt' } }));
  write('app/layout.tsx', LAYOUT);
  init(root, options);
};

const failing = (options?: Parameters<typeof check>[1]) =>
  check(root, options).lines.filter(line => line.startsWith('✗'));

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'pickprompt-check-'));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('check: instalación', () => {
  it('un proyecto bien instalado pasa todo y marca ok', () => {
    installed();
    const result = check(root);
    expect(result.ok).toBe(true);
    expect(result.lines).toHaveLength(5);
    expect(result.lines.every(line => line.startsWith('✓'))).toBe(true);
  });

  it('sin pickprompt en package.json falla esa comprobación y muestra las demás', () => {
    installed();
    write('package.json', JSON.stringify({ dependencies: { next: '16' } }));
    const result = check(root);
    expect(result.ok).toBe(false);
    expect(result.lines).toHaveLength(5);
    expect(failing()).toEqual([expect.stringContaining('pickprompt no está en package.json')]);
  });

  it('una línea sin condición de desarrollo falla', () => {
    installed();
    write('app/layout.tsx', LAYOUT.replace('{children}', `{children}\n      {${OVERLAY_REFERENCE}}`));
    expect(failing()).toEqual([expect.stringContaining('sin la condición de desarrollo')]);
  });

  it('un puerto distinto al de config.yaml dice cuál es cada uno', () => {
    installed();
    write('app/layout.tsx', LAYOUT);
    init(root, { port: 4400 });
    write('.pickprompt/config.yaml', 'port: 4500\n');
    expect(failing()).toEqual([expect.stringContaining('usa el puerto 4400 y config.yaml el 4500')]);
  });

  it('sin layout, sin config válida o sin .gitignore completo falla', () => {
    installed();
    write('.pickprompt/config.yaml', 'port: nope\n');
    write('.gitignore', 'node_modules\n');
    expect(failing()).toHaveLength(2);
    rmSync(join(root, 'app'), { recursive: true });
    expect(failing().some(line => line.includes('No encontré app/layout.tsx'))).toBe(true);
  });
});

describe('check: build de producción', () => {
  it('sin carpeta de build pasa y lo dice', () => {
    installed();
    expect(check(root).lines.at(-1)).toBe('✓ No hay un build de producción que revisar');
  });

  it('un build limpio pasa', () => {
    installed();
    write('dist/assets/index.js', 'console.log("app")');
    expect(check(root).ok).toBe(true);
  });

  it('un script del overlay en el build falla, nombra el archivo y marca no ok', () => {
    installed();
    write('dist/assets/index.js', `document.write('<script src="http://localhost:4300/overlay.js">')`);
    const result = check(root);
    expect(result.ok).toBe(false);
    expect(failing()).toEqual([expect.stringContaining('dist/assets/index.js')]);
  });

  it('.next sin BUILD_ID es de desarrollo y no se revisa; con BUILD_ID sí', () => {
    installed();
    write('.next/server/app/page.js', 'src="http://localhost:4300/overlay.js"');
    expect(check(root).ok).toBe(true);
    write('.next/BUILD_ID', 'abc');
    expect(failing()).toEqual([expect.stringContaining('.next/server/app/page.js')]);
  });

  it('revisa la carpeta indicada con --build y no entra en node_modules ni cache', () => {
    installed();
    write('salida/index.html', '<script src="http://localhost:4300/overlay.js">');
    write('salida/node_modules/x.js', 'localhost:4300/overlay.js');
    write('dist/cache/x.js', 'localhost:4300/overlay.js');
    expect(check(root).ok).toBe(true);
    const result = check(root, { builds: ['salida'] });
    expect(result.ok).toBe(false);
    expect(failing({ builds: ['salida'] })).toEqual([expect.stringMatching(/salida\/index\.html$/)]);
  });
});
