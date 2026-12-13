import { resolveStyleProperties } from '@pickprompt/common/styleProperties';
import { TEMPLATE_ICONS } from '@pickprompt/common/templateIcons';
import { parse } from 'yaml';
import { z } from 'zod';

const headerSchema = z.object({
  name: z.string().trim().min(1),
  icon: z.enum(TEMPLATE_ICONS).catch('edit'),
  default: z.boolean().default(false),
  order: z.number().default(Number.MAX_SAFE_INTEGER),
  model: z.string().optional(),
  styles: z
    .union([z.boolean(), z.string(), z.array(z.string())])
    .optional()
    .transform(resolveStyleProperties),
});

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

export const readBody = (source: string) => (FRONT_MATTER.exec(source)?.[2] ?? source).trim();

const parseYaml = (text: string): unknown => {
  try {
    return parse(text);
  } catch {
    return undefined;
  }
};

export const parseTemplate = (key: string, source: string) => {
  const match = FRONT_MATTER.exec(source);
  const header = match && headerSchema.safeParse(parseYaml(match[1]));
  if (!header || !header.success) return undefined;
  return { ...header.data, key, rules: readBody(source) };
};

export type Template = NonNullable<ReturnType<typeof parseTemplate>>;
