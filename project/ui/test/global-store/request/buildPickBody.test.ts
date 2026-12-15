import { describe, expect, it } from 'vitest';

import type { Draft } from '../../../src/global-store/draft/draftStore';
import { buildPickBody } from '../../../src/global-store/request/buildPickBody';

const draft = (text: string, attachments: Draft['attachments'] = []): Draft => ({
  element: document.createElement('div'),
  target: { tag: 'div' } as Draft['target'],
  text,
  template: 'standard',
  attachments,
});

const file = { name: 'a.png', mime: 'image/png', data: 'eA==' };
const targets = [{ tag: 'a' }, { tag: 'b' }] as Draft['target'][];

describe('buildPickBody', () => {
  it('con un solo pick no numera los adjuntos y su pregunta es el resumen', () => {
    const result = buildPickBody([draft('cámbialo', [file])], [targets[0]]);
    expect(result.multi).toBe(false);
    expect(result.attachments).toEqual([file]);
    expect(result.question).toBe('1. cámbialo');
    expect(result.body[0]).toMatchObject({ prompt: 'cámbialo', template: 'standard', element: targets[0] });
  });

  it('con varios picks numera los adjuntos con el pick al que pertenecen', () => {
    const result = buildPickBody([draft('uno'), draft('dos', [file])], targets);
    expect(result.multi).toBe(true);
    expect(result.attachments).toEqual([{ ...file, pick: 2 }]);
    expect(result.question).toBe('1. uno\n2. dos');
  });

  it('con mensaje único los picks no llevan texto y la pregunta es el mensaje', () => {
    const result = buildPickBody([draft('uno'), draft('dos')], targets, 'hazlos más grandes');
    expect(result.body.map(item => item.prompt)).toEqual([undefined, undefined]);
    expect(result.question).toBe('hazlos más grandes');
  });
});
