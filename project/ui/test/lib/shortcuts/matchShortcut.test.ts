import { describe, expect, it } from 'vitest';

import { matchShortcut } from '../../../src/lib/shortcuts/matchShortcut';

const press = (init: KeyboardEventInit) => new KeyboardEvent('keydown', init);

describe('matchShortcut', () => {
  it('compara los modificadores y la tecla física', () => {
    expect(matchShortcut(press({ altKey: true, code: 'KeyP', key: 'π' }), '1000KeyP')).toBe(true);
    expect(matchShortcut(press({ altKey: true, shiftKey: true, code: 'KeyP' }), '1000KeyP')).toBe(false);
    expect(matchShortcut(press({ ctrlKey: true, shiftKey: true, code: 'Digit1' }), '0110Digit1')).toBe(true);
    expect(matchShortcut(press({ code: 'KeyP' }), '1000KeyP')).toBe(false);
  });
});
