import type { AnswerFile } from '@pickprompt/common/answerBlock';
import { marked, type Tokens } from 'marked';

import { FILES_HEADING, parseFiles } from './parseFiles';

export const parseChangedFiles = (markdown: string): AnswerFile[] => {
  let heading = '';
  return marked.lexer(markdown).flatMap(token => {
    if (token.type === 'heading') heading = token.text.trim();
    if (token.type !== 'list' || !FILES_HEADING.test(heading)) return [];
    return parseFiles((token as Tokens.List).items.map(item => item.text)) ?? [];
  });
};
