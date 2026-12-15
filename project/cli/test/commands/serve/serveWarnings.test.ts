import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { serveWarnings } from '../../../src/commands/serve/serveWarnings';
import { init } from '../../../src/init/init';

let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'pickprompt-serve-'));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('serveWarnings', () => {
  it('avisa de "*" y de un puerto distinto en el layout', () => {
    mkdirSync(join(root, 'app'));
    writeFileSync(join(root, 'app/layout.tsx'), '<body>{children}</body>\n');
    init(root, { port: 4302 });
    expect(serveWarnings(root, 4302, ['http://localhost:*'])).toEqual([]);
    const warnings = serveWarnings(root, 4300, ['*']);
    expect(warnings).toHaveLength(2);
    expect(warnings[1]).toContain('4302');
  });
});
