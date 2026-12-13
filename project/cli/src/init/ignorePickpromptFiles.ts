import { GITIGNORE_ENTRIES, LEGACY_ENTRY } from './gitignoreEntries';

export const ignorePickpromptFiles = (gitignore: string): string | undefined => {
  const lines = gitignore.split('\n').filter(line => !LEGACY_ENTRY.test(line.trim()));
  const kept = lines.join('\n');
  const present = new Set(lines.map(line => line.trim()));
  const missing = GITIGNORE_ENTRIES.filter(entry => !present.has(entry));
  if (!missing.length && kept === gitignore) return undefined;
  const separator = kept === '' || kept.endsWith('\n') ? '' : '\n';
  return `${kept}${separator}${missing.map(entry => `${entry}\n`).join('')}`;
};
