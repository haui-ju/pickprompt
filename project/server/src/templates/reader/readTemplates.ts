import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { COMMON_FILE, DEFAULT_TEMPLATES } from '../defaults/defaultTemplates';
import { parseTemplate, type Template } from './parseTemplate';
import { readBody } from './readBody';
import { templatesDir } from './templatesDir';

const readFiles = (dir: string): Record<string, string> => {
  if (!existsSync(dir)) return DEFAULT_TEMPLATES;
  const names = readdirSync(dir).filter(name => name.endsWith('.md'));
  return Object.fromEntries(names.map(name => [name, readFileSync(join(dir, name), 'utf8')]));
};

const parseFiles = (files: Record<string, string>) => {
  const templates: Template[] = [];
  const broken: string[] = [];
  for (const [file, source] of Object.entries(files)) {
    if (file === COMMON_FILE) continue;
    const template = parseTemplate(file.slice(0, -'.md'.length), source);
    if (template) templates.push(template);
    else broken.push(file);
  }
  templates.sort((a, b) => a.order - b.order || a.key.localeCompare(b.key));
  return { templates, broken };
};

export const readTemplates = (cwd: string) => {
  const files = readFiles(templatesDir(cwd));
  const { templates, broken } = parseFiles(files);
  return {
    common: readBody(files[COMMON_FILE] ?? ''),
    templates: templates.length ? templates : parseFiles(DEFAULT_TEMPLATES).templates,
    broken,
  };
};
