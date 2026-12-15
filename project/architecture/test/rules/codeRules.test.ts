import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { formatViolation } from '../../src/formatViolation';
import { findComments } from '../../src/rules/findComments';
import { findMainSymbols } from '../../src/rules/findMainSymbols';
import { findUnusedExports } from '../../src/rules/findUnusedExports';
import { findUnusedSubpaths } from '../../src/rules/findUnusedSubpaths';
import { CHECKED_SOURCES, EVERY_SOURCE, projectFiles } from '../support/projectFiles';

const checked = projectFiles(CHECKED_SOURCES);
const everything = projectFiles(EVERY_SOURCE);

const exportsOf = (name: string): Record<string, string> =>
  JSON.parse(readFileSync(join(import.meta.dirname, `../../../${name}/package.json`), 'utf8')).exports;

describe('reglas de arquitectura de common, server, cli y las librerías y entradas de ui', () => {
  it('el código no lleva comentarios', () => {
    expect(checked.flatMap(({ path, source }) => findComments(path, source)).map(formatViolation)).toEqual([]);
  });

  it('cada archivo exporta como máximo un símbolo principal', () => {
    expect(checked.flatMap(({ path, source }) => findMainSymbols(path, source)).map(formatViolation)).toEqual([]);
  });

  it('todo export lo importa otro archivo', () => {
    expect(findUnusedExports(checked, everything).map(formatViolation)).toEqual([]);
  });

  it.each(['common', 'server'])('todo subpath de exports de %s tiene un consumidor', name => {
    const sources = everything.map(({ source }) => source);
    expect(findUnusedSubpaths(`@pickprompt/${name}`, exportsOf(name), sources).map(formatViolation)).toEqual([]);
  });
});
