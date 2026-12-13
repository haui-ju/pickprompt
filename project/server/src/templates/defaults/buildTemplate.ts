export interface TemplateDefinition {
  name: string;
  icon: string;
  order: number;
  rules: string[];
  isDefault?: boolean;
}

export const buildTemplate = ({ name, icon, order, rules, isDefault = false }: TemplateDefinition) =>
  ['---', `name: ${name}`, `icon: ${icon}`, `default: ${isDefault}`, `order: ${order}`, '---', '', ...rules, ''].join(
    '\n',
  );
