export const DEFAULT_STYLE_PROPERTIES = [
  'color',
  'background-color',
  'font-family',
  'font-size',
  'font-weight',
  'line-height',
  'margin',
  'padding',
  'border',
  'border-radius',
  'display',
  'width',
  'height',
];

export const MAX_STYLE_PROPERTIES = 30;

const PROPERTY_NAME = /^[a-z-]+$/;

/** Turns the `styles` header of a template (`true`, a comma list or an array) into CSS property names. */
export const resolveStyleProperties = (value?: boolean | string | string[]) => {
  if (value === undefined || value === false) return undefined;
  if (value === true) return DEFAULT_STYLE_PROPERTIES;
  const names = typeof value === 'string' ? value.split(',') : value;
  const valid = names.map(name => name.trim()).filter(name => PROPERTY_NAME.test(name));
  return valid.slice(0, MAX_STYLE_PROPERTIES);
};
