import { describe, expect, it } from 'vitest';

import { findMainSymbols } from '../../src/rules/findMainSymbols';

describe('findMainSymbols', () => {
  it('marca un archivo con dos funciones y las nombra', () => {
    const source = 'export const read = () => 1;\nexport function parse() {}\n';
    expect(findMainSymbols('a.ts', source)).toEqual([
      { rule: 'main-symbol', file: 'a.ts', message: 'exporta 2 símbolos principales: read, parse' },
    ]);
  });

  it('acepta un schema con su tipo y sus constantes', () => {
    const source =
      'export const MAX_PICKS = 12;\nexport const MIN_PICKS = 2;\nexport const pickSchema = {};\nexport type PickRequest = {};\n';
    expect(findMainSymbols('a.ts', source)).toEqual([]);
  });

  it('cuenta dos schemas como dos símbolos principales', () => {
    expect(findMainSymbols('a.ts', 'export const one = {};\nexport const two = {};\n')).toHaveLength(1);
  });

  it.each(['index.ts', 'agent/agent.controller.ts', 'agent/agent.service.ts'])('no revisa %s', file => {
    expect(findMainSymbols(file, 'export const one = 1;\nexport const two = 2;\n')).toEqual([]);
  });
});
