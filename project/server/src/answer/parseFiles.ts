import type { AnswerFile } from '@pickprompt/common/answerBlock';

export const FILES_HEADING = /^archivos$/i;

const FILE_ITEM = /^`?([^`\s:]+\.[\w]+)(?::(\d+))?`?(?:\s+[—–-]\s*(.*))?$/;

export const parseFiles = (items: string[]): AnswerFile[] | undefined => {
  const files = items.map(item => {
    const match = FILE_ITEM.exec(item.trim());
    if (!match) return undefined;
    const [, file, line, note] = match;
    return { file, line: line ? Number(line) : undefined, note: note?.replaceAll('`', '') || undefined };
  });
  if (files.every(file => file !== undefined)) return files;
};
