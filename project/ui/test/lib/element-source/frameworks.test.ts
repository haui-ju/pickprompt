import { afterEach, describe, expect, it } from 'vitest';

import { collectFrames } from '../../../src/lib/element-source/collectFrames';

const element = (extra: object = {}) => Object.assign(document.createElement('button'), extra);

afterEach(() => Reflect.deleteProperty(window, 'ng'));

describe('adaptadores de framework', () => {
  it('Vue: sube por los componentes con su archivo', () => {
    const instance = {
      type: { __file: '/app/src/SaveButton.vue' },
      parent: { type: { __name: 'App', __file: '/app/src/App.vue' }, parent: null },
    };
    expect(collectFrames(element({ __vueParentComponent: instance }))).toEqual([
      { component: 'SaveButton', location: { file: '/app/src/SaveButton.vue' } },
      { component: 'App', location: { file: '/app/src/App.vue' } },
    ]);
  });

  it('Svelte: toma archivo y línea del elemento o de su ancestro', () => {
    const loc = { file: 'src/SaveButton.svelte', line: 4, column: 0 };
    const parent = Object.assign(document.createElement('div'), { __svelte_meta: { loc } });
    const child = element();
    parent.append(child);
    expect(collectFrames(child)).toEqual([{ component: 'SaveButton', location: loc }]);
  });

  it('Angular: da el archivo del componente, sin línea', () => {
    class App {
      static ɵcmp = { debugInfo: { className: 'App', filePath: 'src/main.ts', lineNumber: 5 } };
    }
    const app = new App();
    const host = document.createElement('app-root');
    const target = element();
    Object.assign(window, {
      ng: { getOwningComponent: (node: Element) => (node === target ? app : null), getHostElement: () => host },
    });
    expect(collectFrames(target)).toEqual([{ component: 'App', location: { file: 'src/main.ts' } }]);
  });

  it('la marca del elemento va primero y conserva el nombre del componente', () => {
    const target = element({ __vueParentComponent: { type: { __file: '/app/src/A.vue' } } });
    target.setAttribute('data-pickprompt-source', '/app/src/A.vue:7:3');
    expect(collectFrames(target)[0]).toEqual({
      component: 'A',
      location: { file: '/app/src/A.vue', line: 7, column: 3 },
    });
  });

  it('sin framework no inventa nada', () => {
    expect(collectFrames(element())).toEqual([]);
  });
});
