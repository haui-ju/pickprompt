import { describe, expect, it } from 'vitest';

import { findUnusedSubpaths } from '../../src/rules/findUnusedSubpaths';

const exportsMap = { './readConfig': './src/readConfig.ts', './configSchema': './src/configSchema.ts' };

describe('findUnusedSubpaths', () => {
  it('marca el subpath que nadie importa', () => {
    const sources = ["import { readConfig } from '@pickprompt/server/readConfig';"];
    expect(findUnusedSubpaths('@pickprompt/server', exportsMap, sources)).toEqual([
      {
        rule: 'unused-subpath',
        file: '@pickprompt/server/package.json',
        message: 'el subpath "./configSchema" no lo importa nadie',
      },
    ]);
  });

  it('no confunde un subpath con otro que empieza igual', () => {
    const map = { './log': './src/log.ts', './logLimits': './src/logLimits.ts' };
    const sources = ["import { X } from '@pickprompt/common/logLimits';"];
    expect(findUnusedSubpaths('@pickprompt/common', map, sources).map(({ message }) => message)).toEqual([
      'el subpath "./log" no lo importa nadie',
    ]);
  });
});
