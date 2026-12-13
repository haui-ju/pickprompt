const MAX_COMMAND = 80;

export const describeCommand = (command: string): string | undefined => {
  const line = command.trim().split('\n')[0].replace(/\s+/g, ' ');
  if (!line || line.includes('pickprompt')) return undefined;
  return line.length > MAX_COMMAND ? `${line.slice(0, MAX_COMMAND - 1)}…` : line;
};
