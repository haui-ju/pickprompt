import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import type { LocalReader } from '../../../src/element-source/reader/LocalReader';
import { nextWebpackTranslator } from '../../../src/element-source/translators/nextWebpackTranslator';
import { sourceMapTranslator } from '../../../src/element-source/translators/sourceMapTranslator';

const viteModule = readFileSync(new URL('./fixtures/vite-module.js.txt', import.meta.url), 'utf8');
const MODULE_URL = 'http://localhost:5173/src/components/ClientButton.jsx';
const inlineMap = JSON.parse(
  Buffer.from(/sourceMappingURL=data:[^,]+,(\S+)/.exec(viteModule)![1], 'base64').toString(),
);

const readerOf = (files: Record<string, string>, post: LocalReader['post'] = async () => []): LocalReader => ({
  read: async url => {
    if (!(url in files)) throw new Error(`sin archivo ${url}`);
    return files[url];
  },
  post,
});

describe('sourceMapTranslator', () => {
  it('traduce un módulo real de Vite con mapa incrustado y usa su ruta declarada', async () => {
    const translator = sourceMapTranslator(readerOf({ [MODULE_URL]: viteModule }));
    expect(await translator.translate({ file: MODULE_URL, line: 4, column: 25 })).toEqual({
      file: '/app/src/components/ClientButton.jsx',
      line: 3,
      column: expect.any(Number),
    });
  });

  it('lee el mapa de un archivo vecino, también si está dividido en secciones', async () => {
    const map = { version: 3, sections: [{ offset: { line: 10, column: 0 }, map: inlineMap }] };
    const reader = readerOf({
      'file:///app/.next/chunk.js': 'code',
      'file:///app/.next/chunk.js.map': JSON.stringify(map),
    });
    const found = await sourceMapTranslator(reader).translate({
      file: 'file:///app/.next/chunk.js',
      line: 14,
      column: 25,
    });
    expect(found?.line).toBe(3);
  });

  it('sigue la referencia relativa del comentario', async () => {
    const reader = readerOf({
      'http://localhost:3000/a.js': 'x\n//# sourceMappingURL=maps/a.js.map',
      'http://localhost:3000/maps/a.js.map': JSON.stringify(inlineMap),
    });
    const found = await sourceMapTranslator(reader).translate({
      file: 'http://localhost:3000/a.js',
      line: 4,
      column: 25,
    });
    expect(found?.line).toBe(3);
  });
});

describe('nextWebpackTranslator', () => {
  const file = 'webpack-internal:///(app-pages-browser)/./app/components/ClientButton.tsx';
  const position = { file, line: 8, column: 87 };

  it('pregunta a Next por la línea original', async () => {
    const calls: [string, unknown][] = [];
    const answer = [{ value: { originalStackFrame: { file: 'app/components/ClientButton.tsx', line1: 5 } } }];
    const reader = readerOf({}, async (url, body) => {
      calls.push([url, body]);
      return answer;
    });
    const translator = nextWebpackTranslator(reader, 'http://localhost:3000');
    expect(await translator.translate(position, 'ClientButton')).toEqual({
      file: 'app/components/ClientButton.tsx',
      line: 5,
    });
    expect(calls[0][0]).toBe('http://localhost:3000/__nextjs_original-stack-frames');
    expect(calls[0][1]).toMatchObject({ isServer: false, frames: [{ file, line1: 8, column1: 87 }] });
  });

  it('sin respuesta se queda con el archivo sin línea', async () => {
    const reader = readerOf({}, async () => Promise.reject(new Error('down')));
    const translator = nextWebpackTranslator(reader, 'http://localhost:3000');
    expect(await translator.translate(position)).toEqual({ file: 'app/components/ClientButton.tsx' });
  });
});
