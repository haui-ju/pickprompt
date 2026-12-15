import { parseSource, type SourceComment } from '../parse/parseSource';
import type { Violation } from '../Violation';

const RULE = 'no-comments';
const TOOL_DIRECTIVE = /^\s*(@ts-|oxlint-|prettier-)/;

const startsAt = (source: string, offset: number) =>
  offset + (source.slice(offset).length - source.slice(offset).trimStart().length);

const isDocOfExport = (comment: SourceComment, source: string, exportStarts: number[]) =>
  comment.kind === 'block' && comment.text.startsWith('*') && exportStarts.includes(startsAt(source, comment.end));

/** Lists the comments that are neither a tool directive nor the JSDoc written right above a top-level export. */
export const findComments = (file: string, source: string): Violation[] => {
  const { comments, exportStarts } = parseSource(source, file);
  return comments
    .filter(comment => !TOOL_DIRECTIVE.test(comment.text) && !isDocOfExport(comment, source, exportStarts))
    .map(({ line }) => ({ rule: RULE, file, line, message: 'el código no lleva comentarios' }));
};
