import { describe, expect, it } from 'vitest';

import { findUnregisteredStyles } from '../../src/rules/findUnregisteredStyles';

const folder = 'ui/src/components-app/Dock';
const withStyles = {
  path: `${folder}/index.tsx`,
  source:
    "import dockCss from './Dock.css';\nimport { registerStyles } from '../../lib/styles';\n\nregisterStyles(dockCss);\n\nexport const Dock = () => null;\n",
};

describe('findUnregisteredStyles', () => {
  it('acepta un componente que importa y registra su CSS', () => {
    expect(findUnregisteredStyles(folder, [`${folder}/Dock.css`], withStyles)).toEqual([]);
  });

  it('marca el CSS que el index.tsx no importa ni registra', () => {
    const index = { path: `${folder}/index.tsx`, source: 'export const Dock = () => null;\n' };
    expect(findUnregisteredStyles(folder, [`${folder}/Dock.css`], index).map(({ rule, file }) => [rule, file])).toEqual(
      [
        ['unregistered-styles', `${folder}/Dock.css`],
        ['unregistered-styles', `${folder}/index.tsx`],
      ],
    );
  });

  it('marca el CSS importado pero sin registrar', () => {
    const index = {
      path: `${folder}/index.tsx`,
      source: "import dockCss from './Dock.css';\n\nexport const Dock = () => dockCss;\n",
    };
    expect(findUnregisteredStyles(folder, [`${folder}/Dock.css`], index)).toHaveLength(1);
  });

  it('pide una llamada por cada archivo CSS', () => {
    expect(findUnregisteredStyles(folder, [`${folder}/Dock.css`, `${folder}/Extra.css`], withStyles)).toHaveLength(2);
  });

  it('no revisa una carpeta sin CSS ni sin index', () => {
    expect(findUnregisteredStyles(folder, [], withStyles)).toEqual([]);
    expect(findUnregisteredStyles(folder, [`${folder}/Dock.css`], undefined)).toEqual([]);
  });
});
