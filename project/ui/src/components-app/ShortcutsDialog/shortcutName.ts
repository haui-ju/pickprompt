const MODIFIERS: Array<[keyof KeyboardEvent, string]> = [
  ['ctrlKey', 'Ctrl'],
  ['altKey', 'Alt'],
  ['shiftKey', 'Shift'],
  ['metaKey', 'Meta'],
];
const KEY_CODE = /^(?:Key([A-Z])|Digit(\d)|(F\d{1,2})|(Tab))$/;

/** The shortcut written like `Alt+Shift+K` for a key press; undefined while only modifiers are held. */
export const shortcutName = (event: KeyboardEvent) => {
  const match = KEY_CODE.exec(event.code);
  const key = match?.slice(1).find(Boolean);
  if (!key) return undefined;
  const held = MODIFIERS.filter(([flag]) => event[flag]).map(([, name]) => name);
  return [...held, key].join('+');
};
