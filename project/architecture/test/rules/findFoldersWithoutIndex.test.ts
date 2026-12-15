import { describe, expect, it } from 'vitest';

import { findFoldersWithoutIndex } from '../../src/rules/findFoldersWithoutIndex';

describe('findFoldersWithoutIndex', () => {
  it('marca la librería sin index', () => {
    const paths = ['ui/src/lib/pick/startPick.ts', 'ui/src/lib/drag/index.ts', 'ui/src/lib/drag/startDrag.ts'];
    expect(findFoldersWithoutIndex(paths)).toEqual([
      { rule: 'folder-index', file: 'ui/src/lib/pick', message: 'la carpeta no tiene index.ts o index.tsx' },
    ]);
  });

  it('acepta index.tsx en una librería y no cuenta un index dentro de una subcarpeta', () => {
    expect(findFoldersWithoutIndex(['ui/src/lib/icons/index.tsx'])).toEqual([]);
    expect(findFoldersWithoutIndex(['ui/src/lib/a/inner/index.ts'])).toHaveLength(1);
  });

  it('exige index.tsx en un componente y acepta index.ts solo en common', () => {
    const paths = [
      'ui/src/components/Button/index.tsx',
      'ui/src/components/Card/index.ts',
      'ui/src/components/common/index.ts',
      'ui/src/components-app/Dock/Dock.tsx',
      'ui/src/components-app/common/index.tsx',
    ];
    expect(findFoldersWithoutIndex(paths).map(({ file }) => file)).toEqual([
      'ui/src/components/Card',
      'ui/src/components-app/Dock',
      'ui/src/components-app/common',
    ]);
  });
});
