import { describe, expect, it } from 'vitest';

import { collectFrames } from '../../../src/lib/element-source/collectFrames';

const withFiber = (fiber: object) => {
  const element = document.createElement('button');
  Object.assign(element, { __reactFiber$abc: fiber });
  return element;
};

const stackOf = (...lines: string[]) => ({ stack: ['Error: react-stack-top-frame', ...lines].join('\n') });

describe('collectFrames', () => {
  it('React 18: usa la posición directa y el nombre del dueño', () => {
    const element = withFiber({
      _debugSource: { fileName: '/app/A.jsx', lineNumber: 3, columnNumber: 5 },
      _debugOwner: { type: { name: 'ClientButton' } },
    });
    expect(collectFrames(element)[0]).toEqual({
      component: 'ClientButton',
      location: { file: '/app/A.jsx', line: 3, column: 5 },
    });
  });

  it('React 19: toma la primera línea del rastro que no es la fábrica de JSX', () => {
    const element = withFiber({
      _debugStack: stackOf(
        '    at exports.jsxDEV (http://localhost:3000/react.js:954:33)',
        '    at Primitive.button (http://localhost:3000/radix.js:2000:372)',
      ),
      _debugOwner: {
        type: { displayName: 'Primitive.button' },
        _debugStack: stackOf('    at jsx (x.js:1:1)', '    at DialogDemo (http://localhost:3000/app.js:12:376)'),
        _debugOwner: { type: { name: 'DialogDemo' } },
      },
    });
    expect(collectFrames(element).slice(0, 2)).toEqual([
      { component: 'Primitive.button', stack: 'at Primitive.button (http://localhost:3000/radix.js:2000:372)' },
      { component: 'DialogDemo', stack: 'at DialogDemo (http://localhost:3000/app.js:12:376)' },
    ]);
  });

  it.each(['    at http://localhost:5173/src/RoomList.jsx:4:106', '@http://localhost:5173/src/RoomList.jsx:4:106'])(
    'no confunde la extensión .jsx de una función anónima con la fábrica (%s)',
    line => {
      const element = withFiber({ _debugStack: stackOf('    at exports.jsxDEV (react.js:1:1)', line) });
      expect(collectFrames(element)[0].stack).toBe(line.trim());
    },
  );

  it('sigue a los dueños de componentes de servidor', () => {
    const element = withFiber({
      _debugStack: stackOf(
        '    at fakeJSXCallSite (a.js:1:1)',
        '    at Card (about://React/Server/file:///x.js?6:70:432)',
      ),
      _debugOwner: {
        name: 'Card',
        debugStack: stackOf('    at Page (about://React/Server/file:///x.js?0:112:5)'),
        owner: { name: 'Page' },
      },
    });
    expect(collectFrames(element).map(frame => frame.component)).toEqual(['Card', 'Page']);
  });

  it('sube al ancestro que sí pertenece a React', () => {
    const parent = withFiber({ _debugOwner: { type: { name: 'Logo' } } });
    const child = document.createElement('span');
    parent.append(child);
    expect(collectFrames(child)).toEqual([{ component: 'Logo' }]);
  });

  it('sin React o sin datos devuelve una lista vacía', () => {
    expect(collectFrames(document.createElement('div'))).toEqual([]);
    expect(collectFrames(withFiber({}))).toEqual([]);
  });
});
