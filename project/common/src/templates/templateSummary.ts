import type { TemplateIcon } from './templateIcons';

export interface TemplateSummary {
  key: string;
  name: string;
  icon: TemplateIcon;
  default: boolean;
  styles?: string[];
}

export const ASK_TEMPLATE = 'ask';
export const INSERT_TEMPLATE = 'insert';
