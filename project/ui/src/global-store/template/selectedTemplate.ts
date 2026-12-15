import type { TemplateState } from './templateStore';

export const selectedTemplate = ({ templates, chosen }: TemplateState) =>
  templates.find(template => template.key === chosen) ?? templates.find(template => template.default);
