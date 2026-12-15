import { describe, expect, it } from 'vitest';

import { findLayering } from '../../src/rules/findLayering';

describe('findLayering', () => {
  it('marca un import de lib hacia components', () => {
    const source = "import { Highlight } from '../../components/Highlight';\n";
    expect(findLayering('ui/src/lib/pick/rectOf.ts', source)).toEqual([
      {
        rule: 'layering',
        file: 'ui/src/lib/pick/rectOf.ts',
        line: 1,
        message: 'ui/src/lib/ no puede importar ../../components/Highlight',
      },
    ]);
  });

  it('acepta que una librería importe otra librería y paquetes', () => {
    const source = "import { Rect } from '../geometry';\nimport { z } from 'zod';\nimport { a } from './a';\n";
    expect(findLayering('ui/src/lib/pick/rectOf.ts', source)).toEqual([]);
  });

  it('marca un componente genérico que importa un componente de la aplicación o el estado global', () => {
    const source =
      "import { Dock } from '../../components-app/Dock';\nimport { store } from '../../global-store/pick/pickStore';\n";
    expect(findLayering('ui/src/components/Button/index.tsx', source)).toHaveLength(2);
  });

  it('acepta que un componente genérico importe otro y una librería', () => {
    const source =
      "import { Icon } from '../Icon';\nimport { ICON_PATHS } from '../../lib/icons';\nimport { VARIANTS } from '../common';\n";
    expect(findLayering('ui/src/components/Button/index.tsx', source)).toEqual([]);
  });

  it('acepta que un componente de la aplicación importe componentes, librerías y el store', () => {
    const source =
      "import { Button } from '../../components/Button';\nimport { Chip } from '../Chip';\nimport { x } from '../../lib/pick';\nimport { s } from '../../global-store/pick/pickStore';\n";
    expect(findLayering('ui/src/components-app/Dock/index.tsx', source)).toEqual([]);
  });

  it('marca un componente de la aplicación que importa una carpeta de otra capa', () => {
    expect(
      findLayering('ui/src/components-app/Dock/index.tsx', "import { x } from '../../entries/panel';\n"),
    ).toHaveLength(1);
  });

  it('marca un archivo del estado global que importa una pantalla', () => {
    const source =
      "import { Dock } from '../../components-app/Dock';\nimport { ThreadEntry } from '../../components-app/AnswerPanel/ThreadEntry';\n";
    expect(findLayering('ui/src/global-store/request/showReply.ts', source)).toHaveLength(2);
  });

  it('acepta que el estado global importe otro estado, librerías y paquetes', () => {
    const source =
      "import { threadStore } from '../thread/threadStore';\nimport { collectFrames } from '../../lib/element-source';\nimport { createStore } from 'zustand/vanilla';\n";
    expect(findLayering('ui/src/global-store/pick/pickStore.ts', source)).toEqual([]);
  });

  it('acepta que un componente de la aplicación lea el estado global', () => {
    expect(
      findLayering(
        'ui/src/components-app/Dock/index.tsx',
        "import { dockStore } from '../../global-store/dock/dockStore';\n",
      ),
    ).toEqual([]);
  });

  it('marca un componente genérico que importa el estado global', () => {
    expect(
      findLayering(
        'ui/src/components/Button/index.tsx',
        "import { dockStore } from '../../global-store/dock/dockStore';\n",
      ),
    ).toHaveLength(1);
  });

  it('no revisa los archivos de otras carpetas', () => {
    expect(findLayering('ui/src/entries/panel.ts', "import { App } from '../components-app/App';\n")).toEqual([]);
  });
});
