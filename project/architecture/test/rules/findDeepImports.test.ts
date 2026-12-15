import { describe, expect, it } from 'vitest';

import { findDeepImports } from '../../src/rules/findDeepImports';

describe('findDeepImports', () => {
  it('marca un archivo fuera de la librería que importa un archivo interno', () => {
    const source = "import { startPick } from '../lib/pick/startPick';\n";
    expect(findDeepImports('ui/src/app/App.tsx', source)).toEqual([
      {
        rule: 'deep-import',
        file: 'ui/src/app/App.tsx',
        line: 1,
        message: 'importa ../lib/pick/startPick: usa lib/pick (su index)',
      },
    ]);
  });

  it('acepta importar el index, con o sin /index', () => {
    const source = "import { a } from '../lib/pick';\nimport { b } from '../lib/pick/index';\n";
    expect(findDeepImports('ui/src/app/App.tsx', source)).toEqual([]);
  });

  it('acepta los archivos de la propia librería y sus pruebas', () => {
    const source = "import { startPick } from './startPick';\n";
    expect(findDeepImports('ui/src/lib/pick/index.ts', source)).toEqual([]);
    expect(
      findDeepImports('ui/test/lib/pick/pick.test.ts', "import { x } from '../../../src/lib/pick/createLayers';\n"),
    ).toEqual([]);
  });

  it('marca el archivo interno de otra librería, también desde dentro de lib', () => {
    expect(findDeepImports('ui/src/lib/selection/startArea.ts', "import { x } from '../pick/rectOf';\n")).toHaveLength(
      1,
    );
  });

  it('marca las reexportaciones con from y no mira los paquetes', () => {
    const source = "export { x } from '../lib/pick/x';\nimport { y } from 'preact';\n";
    expect(findDeepImports('ui/src/app/index.ts', source)).toHaveLength(1);
  });
});
