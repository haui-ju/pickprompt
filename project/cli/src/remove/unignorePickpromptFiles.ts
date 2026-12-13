import { GITIGNORE_ENTRIES, LEGACY_ENTRY } from '../init/gitignoreEntries';

const isOwn = (line: string) => GITIGNORE_ENTRIES.includes(line.trim()) || LEGACY_ENTRY.test(line.trim());

export const unignorePickpromptFiles = (gitignore: string): string | undefined => {
  const lines = gitignore.split('\n');
  const kept = lines.filter(line => !isOwn(line));
  if (kept.length === lines.length) return undefined;
  const text = kept.join('\n').replace(/\n+$/, '');
  return text && `${text}\n`;
};
