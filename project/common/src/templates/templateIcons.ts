export const TEMPLATE_ICONS = [
  'edit',
  'ask',
  'style',
  'text',
  'a11y',
  'bug',
  'layout',
  'data',
  'speed',
  'insert',
] as const;

export type TemplateIcon = (typeof TEMPLATE_ICONS)[number];
