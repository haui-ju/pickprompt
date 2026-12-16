export interface Mark {
  offset: number;
  line: number;
  column: number;
}

export const markPositions = (code: string, file: string, marks: Mark[]) =>
  [...marks]
    .sort((a, b) => b.offset - a.offset)
    .reduce((result, { offset, line, column }) => {
      const value = `${file}:${line}:${column}`.replaceAll('"', '&quot;');
      return `${result.slice(0, offset)} data-pickprompt-source="${value}"${result.slice(offset)}`;
    }, code);
