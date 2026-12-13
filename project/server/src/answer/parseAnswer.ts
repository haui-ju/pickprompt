import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import { marked, type Token, type Tokens } from 'marked';

import { FILES_HEADING, parseFiles } from './parseFiles';
import { parseInline } from './parseInline';
import { parseQuestion } from './parseQuestion';

const MAX_ROWS = 6;
const MAX_LINES = 10;
const MAX_FILES = 4;
const WARNING = /^\[!aviso\]\s*/i;
const QUESTION = /^question$/i;
const ENDPOINT = /^endpoint\s+(\S+)\s+(\S+)/i;

interface Context {
  heading: string;
  concluded: boolean;
}

const extract = (text: string) => {
  const lines = text.split('\n');
  return { text: lines.slice(0, MAX_LINES).join('\n'), more: Math.max(0, lines.length - MAX_LINES) };
};

const toCode = ({ lang = '', text }: Tokens.Code): AnswerBlock => {
  const { text: code, more } = extract(text);
  if (QUESTION.test(lang)) return parseQuestion(text);
  const endpoint = ENDPOINT.exec(lang);
  if (endpoint) return { type: 'endpoint', method: endpoint[1].toUpperCase(), url: endpoint[2], excerpt: code, more };
  return { type: 'code', language: lang, code, more };
};

const toTable = ({ header, rows }: Tokens.Table): AnswerBlock => ({
  type: 'table',
  header: header.map(cell => parseInline(cell.tokens)),
  rows: rows.slice(0, MAX_ROWS).map(row => row.map(cell => parseInline(cell.tokens))),
  more: Math.max(0, rows.length - MAX_ROWS),
});

const toList = ({ items }: Tokens.List, context: Context): AnswerBlock => {
  const files = FILES_HEADING.test(context.heading) && parseFiles(items.map(item => item.text));
  if (files) return { type: 'files', items: files.slice(0, MAX_FILES), more: Math.max(0, files.length - MAX_FILES) };
  return { type: 'list', items: items.map(item => parseInline(marked.Lexer.lexInline(item.text))) };
};

const toQuote = ({ text }: Tokens.Blockquote, context: Context): AnswerBlock => {
  const content = parseInline(marked.Lexer.lexInline(text.trim().replace(WARNING, '')));
  if (WARNING.test(text.trim())) return { type: 'warning', content };
  if (context.concluded) return { type: 'text', content };
  context.concluded = true;
  return { type: 'conclusion', content };
};

const toBlock = (token: Token, context: Context): AnswerBlock | undefined => {
  if (token.type === 'space' || token.type === 'hr') return undefined;
  if (token.type === 'heading') {
    context.heading = token.text.trim();
    return { type: 'section', title: context.heading };
  }
  if (token.type === 'table') return toTable(token as Tokens.Table);
  if (token.type === 'code') return toCode(token as Tokens.Code);
  if (token.type === 'list') return toList(token as Tokens.List, context);
  if (token.type === 'blockquote') return toQuote(token as Tokens.Blockquote, context);
  if (token.type === 'paragraph') return { type: 'text', content: parseInline(token.tokens) };
  return { type: 'text', content: [{ text: token.raw.trim() }] };
};

export const parseAnswer = (markdown: string): AnswerBlock[] => {
  const context: Context = { heading: '', concluded: false };
  return marked.lexer(markdown).flatMap(token => toBlock(token, context) ?? []);
};
