import { describe, expect, it } from 'vitest';

import { parseStackLine } from '../../../src/element-source/position/parseStackLine';

describe('parseStackLine', () => {
  it.each([
    [
      'at ClientButton (http://localhost:3000/_next/a.js:12:376)',
      { file: 'http://localhost:3000/_next/a.js', line: 12, column: 376 },
    ],
    ['ClientButton@http://localhost:3000/a.js:2:3', { file: 'http://localhost:3000/a.js', line: 2, column: 3 }],
    [
      'at Card (about://React/Server/file:///app/.next/%5Broot%5D.js?6:70:432)',
      { file: 'file:///app/.next/%5Broot%5D.js', line: 70, column: 432 },
    ],
    [
      'at Card (about://React/Server/webpack-internal:///(rsc)/./app/Card.tsx?6:11:94)',
      { file: 'about://React/Server/webpack-internal:///(rsc)/./app/Card.tsx?6', line: 11, column: 94 },
    ],
  ])('entiende %s', (line, position) => expect(parseStackLine(line)).toEqual(position));

  it('ignora lo que no es una posición', () => {
    expect(parseStackLine('Error: react-stack-top-frame')).toBeUndefined();
  });
});
