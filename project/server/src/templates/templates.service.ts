import type { PromptEvent } from '@pickprompt/common/promptEvent';
import type { TemplateSummary } from '@pickprompt/common/templateSummary';

import type { Template } from './reader/parseTemplate';
import { readTemplates } from './reader/readTemplates';

const defaultOf = (templates: Template[]) => templates.find(template => template.default) ?? templates[0];

export class TemplatesService {
  constructor(private readonly cwd: string) {}

  list(): TemplateSummary[] {
    const { templates } = readTemplates(this.cwd);
    const { key: defaultKey } = defaultOf(templates);
    return templates.map(({ key, name, icon, styles }) => ({ key, name, icon, styles, default: key === defaultKey }));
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

  modelForEvent({ template, picks }: Pick<PromptEvent, 'template' | 'picks'>) {
    if (!picks) return this.modelFor(template);
    const models = new Set(picks.map(pick => this.modelFor(pick.template ?? template)));
    return models.size === 1 ? [...models][0] : undefined;
  }

  rulesForEvent({ template, picks }: Pick<PromptEvent, 'template' | 'picks'>) {
    if (!picks) return this.rulesFor(template);
    const { common, templates } = readTemplates(this.cwd);
    const sections = picks.flatMap((pick, index) => {
      const key = pick.template ?? template;
      const rules = templates.find(item => item.key === key)?.rules;
      return rules ? `Pick ${index + 1} (${key}):\n${rules}` : [];
    });
    return [common, ...sections].filter(Boolean).join('\n\n');
  }
}
