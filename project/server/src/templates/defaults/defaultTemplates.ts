import { askTemplate } from './askTemplate';
import { commonTemplate } from './commonTemplate';
import { insertTemplate } from './insertTemplate';
import { standardTemplate } from './standardTemplate';

export const COMMON_FILE = 'common.md';

export const DEFAULT_TEMPLATES: Record<string, string> = {
  [COMMON_FILE]: commonTemplate,
  'standard.md': standardTemplate,
  'ask.md': askTemplate,
  'insert.md': insertTemplate,
};
