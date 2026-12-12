import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ignoreSessionDir } from '../../src/init/ignoreSessionDir';
import { init } from '../../src/init/init';
import { OVERLAY_TAG } from '../../src/init/insertOverlayTag';

const LAYOUT = `export default function Layout({ children }) {
  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
`;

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
  it('inserta la línea dentro de body e ignora .pickprompt/', () => {
    write('app/layout.tsx', LAYOUT);
    expect(init(root)).toEqual(['app/layout.tsx', '.gitignore']);
    expect(read('app/layout.tsx')).toContain(`<body>{children}${OVERLAY_TAG}</body>`);
    expect(read('.gitignore')).toBe('.pickprompt/\n');
  });

  it('respeta la sangría cuando </body> está en su propia línea', () => {
    write('app/layout.tsx', '<body>\n        {children}\n      </body>\n');
    init(root);
    expect(read('app/layout.tsx')).toBe(`<body>\n        {children}\n        ${OVERLAY_TAG}\n      </body>\n`);
  });

  it('no cambia nada la segunda vez', () => {
    write('app/layout.tsx', LAYOUT);
    init(root);
    const first = read('app/layout.tsx');
    expect(init(root)).toEqual([]);
    expect(read('app/layout.tsx')).toBe(first);
  });

  it('usa src/app/layout.tsx', () => {
    write('src/app/layout.tsx', LAYOUT);
    expect(init(root)).toContain('src/app/layout.tsx');
  });

  it('actúa sobre la carpeta indicada', () => {
    write('apps/web/app/layout.tsx', LAYOUT);
    expect(init(join(root, 'apps/web'))).toContain('app/layout.tsx');
    expect(read('apps/web/.gitignore')).toBe('.pickprompt/\n');
  });

  it('sin layout muestra la línea y no escribe nada', () => {
    expect(() => init(root)).toThrow(OVERLAY_TAG);
    expect(() => read('.gitignore')).toThrow();
  });

  it('sin body no modifica ningún archivo', () => {
    write('app/layout.tsx', 'export default ({ children }) => children;\n');
    expect(() => init(root)).toThrow(OVERLAY_TAG);
    expect(read('app/layout.tsx')).toBe('export default ({ children }) => children;\n');
    expect(() => read('.gitignore')).toThrow();
  });
});

describe('ignoreSessionDir', () => {
  it('añade la entrada con salto de línea previo si falta', () => {
    expect(ignoreSessionDir('node_modules')).toBe('node_modules\n.pickprompt/\n');
  });

  it.each(['.pickprompt', '.pickprompt/', '/.pickprompt/'])('no duplica %s', entry => {
    expect(ignoreSessionDir(`${entry}\n`)).toBeUndefined();
  });
});
