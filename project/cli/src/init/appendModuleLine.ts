export const appendModuleLine = (source: string, line: string) => {
  if (source.includes('/overlay.js')) return { status: 'present' } as const;
  const separator = source === '' || source.endsWith('\n') ? '' : '\n';
  return { status: 'inserted', source: `${source}${separator}${line}\n` } as const;
};
