import type { TemplateSummary } from '@pickprompt/common/templateSummary';

import type { Template } from './reader/parseTemplate';
import { readTemplates } from './reader/readTemplates';

const defaultOf = (templates: Template[]) => templates.find(template => template.default) ?? templates[0];

export class TemplatesService {
  constructor(private readonly cwd: string) {}

  list(): TemplateSummary[] {
    const { templates } = readTemplates(this.cwd);
    const { key: defaultKey } = defaultOf(templates);
    return templates.map(({ key, name, icon }) => ({ key, name, icon, default: key === defaultKey }));
  }

  defaultKey() {
    return defaultOf(readTemplates(this.cwd).templates).key;
  }

  modelFor(key: string) {
    return readTemplates(this.cwd).templates.find(template => template.key === key)?.model;
  }

  rulesFor(key: string) {
    const { common, templates } = readTemplates(this.cwd);
    const rules = templates.find(template => template.key === key)?.rules;
    return [common, rules].filter(Boolean).join('\n\n');
  }
}
