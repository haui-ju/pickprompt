const ENTRY = '.pickprompt/';

export const ignoreSessionDir = (gitignore: string): string | undefined => {
  const entries = gitignore.split('\n').map(line => line.trim().replace(/^\/|\/$/g, ''));
  if (entries.includes('.pickprompt')) return undefined;
  const separator = gitignore === '' || gitignore.endsWith('\n') ? '' : '\n';
  return `${gitignore}${separator}${ENTRY}\n`;
};
