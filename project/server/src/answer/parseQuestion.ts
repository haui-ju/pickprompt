import type { AnswerBlock } from '@pickprompt/common/answerBlock';

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 4;
const OPTION = /^-\s+(.+?)\s*(?:\|\s*(.*))?$/;

export const parseQuestion = (source: string): AnswerBlock => {
  const lines = source
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);
  const options = lines
    .map(line => OPTION.exec(line))
    .filter((match): match is RegExpExecArray => match !== null)
    .map(([, label, detail = '']) => ({ label, detail }));
  const text = lines.filter(line => !OPTION.test(line)).join(' ');
  if (!text || options.length < MIN_OPTIONS || options.length > MAX_OPTIONS) {
    return { type: 'text', content: [{ text: source.trim() }] };
  }
  return { type: 'question', text: [{ text }], options };
};
