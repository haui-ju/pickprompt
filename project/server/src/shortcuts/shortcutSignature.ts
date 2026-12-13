const MODIFIERS = ['alt', 'ctrl', 'shift', 'meta'];
const KEY = /^([a-z]|\d|f\d{1,2})$/i;
const RESERVED = ['0100KeyC', '0001KeyC'];

const codeOf = (key: string) => {
  if (/^\d$/.test(key)) return `Digit${key}`;
  if (/^f\d+$/i.test(key)) return key.toUpperCase();
  return `Key${key.toUpperCase()}`;
};

export const shortcutSignature = (shortcut: string) => {
  const keys = shortcut.split('+').map(key => key.trim());
  const key = keys.pop()!;
  const held = keys.map(name => name.toLowerCase());
  if (!held.length || !KEY.test(key) || held.some(name => !MODIFIERS.includes(name))) return undefined;
  const signature = MODIFIERS.map(name => Number(held.includes(name))).join('') + codeOf(key);
  return RESERVED.includes(signature) ? undefined : signature;
};
