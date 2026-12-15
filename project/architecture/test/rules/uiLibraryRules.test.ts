import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { formatViolation } from '../../src/formatViolation';
import { findDeepImports } from '../../src/rules/findDeepImports';
import { findLayering } from '../../src/rules/findLayering';
import { findUnregisteredStyles } from '../../src/rules/findUnregisteredStyles';
import { findFoldersWithoutIndex } from '../../src/rules/findFoldersWithoutIndex';
import { findUnusedIndexExports } from '../../src/rules/findUnusedIndexExports';
import { EVERY_SOURCE, projectCssFiles, projectFiles } from '../support/projectFiles';

const uiFiles = projectFiles(['ui/src', 'ui/test', 'ui/gallery']);
const libraryFiles = projectFiles(['ui/src/lib']);
const layeredFiles = projectFiles(['ui/src/lib', 'ui/src/components', 'ui/src/components-app', 'ui/src/global-store']);
const everything = projectFiles(EVERY_SOURCE);

const libraries = [...new Set(libraryFiles.map(({ path }) => path.split('/')[3]))];
const indexOf = (library: string) =>
  libraryFiles.find(({ path }) => /\/index\.tsx?$/.test(path) && path.startsWith(`ui/src/lib/${library}/`));
const belongsTo = (path: string, library: string) =>
  path.startsWith(`ui/src/lib/${library}/`) || path.startsWith(`ui/test/lib/${library}/`);

describe('reglas de las librerías de ui', () => {
  it('nadie importa un archivo interno de una librería desde fuera', () => {
    expect(uiFiles.flatMap(({ path, source }) => findDeepImports(path, source)).map(formatViolation)).toEqual([]);
  });

  it('cada capa de ui solo importa de las capas que le corresponden', () => {
    expect(layeredFiles.flatMap(({ path, source }) => findLayering(path, source)).map(formatViolation)).toEqual([]);
  });

  it('cada librería y cada componente tienen su index', () => {
    expect(findFoldersWithoutIndex(layeredFiles.map(({ path }) => path)).map(formatViolation)).toEqual([]);
  });

  it.each(libraries)('el index de %s reexporta solo lo que se usa fuera', library => {
    const index = indexOf(library)!;
    const outside = everything.filter(({ path }) => !belongsTo(path, library));
    expect(findUnusedIndexExports(index, outside).map(formatViolation)).toEqual([]);
  });

  it('cada componente con CSS lo importa y lo registra en su index', () => {
    const styled = projectCssFiles(['ui/src/components', 'ui/src/components-app']);
    const folders = [...new Set(styled.map(path => path.slice(0, path.lastIndexOf('/'))))];
    const violations = folders.flatMap(folder => {
      const index = layeredFiles.find(({ path }) => path === `${folder}/index.tsx` || path === `${folder}/index.ts`);
      return findUnregisteredStyles(
        folder,
        styled.filter(path => path.startsWith(`${folder}/`) && !path.slice(folder.length + 1).includes('/')),
        index,
      );
    });
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('la carpeta ui/src/app ya no existe: el estado vive en global-store', () => {
    expect(existsSync(resolve(import.meta.dirname, '../../../ui/src/app'))).toBe(false);
  });
});
