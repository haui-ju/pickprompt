import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { serveWarnings } from '../../src/commands/serveWarnings';
import { init } from '../../src/init/init';
import { remove } from '../../src/remove/remove';

let root: string;

const write = (path: string, content: string) => {
  mkdirSync(join(root, path, '..'), { recursive: true });
  writeFileSync(join(root, path), content);
};
const read = (path: string) => readFileSync(join(root, path), 'utf8');

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'pickprompt-remove-'));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('remove', () => {
  it.each(['<body>{children}</body>\n', '<body>\n  {children}\n</body>\n'])(
    'deja el layout y .gitignore como antes (%j)',
    layout => {
      write('app/layout.tsx', layout);
      write('.gitignore', 'node_modules\n');
      init(root, { condition: { name: 'APP_ENV', value: 'local' } });
      expect(remove(root)).toEqual({ changed: ['app/layout.tsx', '.gitignore'], warnings: [] });
      expect(read('app/layout.tsx')).toBe(layout);
      expect(read('.gitignore')).toBe('node_modules\n');
      expect(read('.pickprompt/config.yaml')).toContain('port');
    },
  );

  it('no toca una línea cambiada a mano y lo dice', () => {
    const layout = '<body>{dev && <script src="http://localhost:4300/overlay.js" />}</body>\n';
    write('app/layout.tsx', layout);
    expect(remove(root).warnings[0]).toContain('quítala a mano');
    expect(read('app/layout.tsx')).toBe(layout);
  });

  it('sin nada que quitar no cambia nada', () => {
    expect(remove(root)).toEqual({ changed: [], warnings: [] });
  });
});

describe('avisos de serve', () => {
  it('avisa de "*" y de un puerto distinto en el layout', () => {
    write('app/layout.tsx', '<body>{children}</body>\n');
    init(root, { port: 4302 });
    expect(serveWarnings(root, 4302, ['http://localhost:*'])).toEqual([]);
    const warnings = serveWarnings(root, 4300, ['*']);
    expect(warnings).toHaveLength(2);
    expect(warnings[1]).toContain('4302');
  });
});
