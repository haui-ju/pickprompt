import { describe, expect, it } from 'vitest';

import { shortcutName } from '../../../src/components-app/ShortcutsDialog/shortcutName';

const press = (code: string, modifiers: KeyboardEventInit = {}) =>
  shortcutName(new KeyboardEvent('keydown', { code, ...modifiers }));

describe('shortcutName', () => {
  it.each([
    ['KeyK', { altKey: true }, 'Alt+K'],
    ['Digit1', { ctrlKey: true, shiftKey: true }, 'Ctrl+Shift+1'],
    ['F4', {}, 'F4'],
    ['Tab', {}, 'Tab'],
    ['KeyP', { altKey: true, metaKey: true }, 'Alt+Meta+P'],
  ])('%s con %o da %s', (code, modifiers, name) => {
    expect(press(code, modifiers)).toBe(name);
  });

  it('con solo modificadores o teclas sin nombre no da nada', () => {
    expect(press('AltLeft', { altKey: true })).toBeUndefined();
    expect(press('Enter')).toBeUndefined();
  });
});
