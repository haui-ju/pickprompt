import type { AnswerBlock, Span } from '@pickprompt/common/answerBlock';

import { formatStamp } from '../store/formatStamp';
import type { HistoryEntry, HistoryExchange } from './HistoryEntry';

const plain = (spans: Span[]) => spans.map(span => span.text).join('');

const row = (cells: Span[][]) => `| ${cells.map(plain).join(' | ')} |`;

const renderers: { [Type in AnswerBlock['type']]: (block: Extract<AnswerBlock, { type: Type }>) => string } = {
  conclusion: ({ content }) => `> ${plain(content)}`,
  text: ({ content }) => plain(content),
  warning: ({ content }) => `> [!aviso] ${plain(content)}`,
  section: ({ title }) => `### ${title}`,
  list: ({ items }) => items.map(item => `- ${plain(item)}`).join('\n'),
  table: ({ header, rows }) => [row(header), row(header.map(() => [{ text: '---' }])), ...rows.map(row)].join('\n'),
  code: ({ language, code }) => `\`\`\`${language}\n${code}\n\`\`\``,
  endpoint: ({ method, url, excerpt }) => `\`\`\`endpoint ${method} ${url}\n${excerpt}\n\`\`\``,
  files: ({ items }) =>
    items
      .map(({ file, line, note }) => `- ${[file, line].filter(Boolean).join(':')}${note ? ` — ${note}` : ''}`)
      .join('\n'),
  question: ({ text, options }) =>
    [plain(text), ...options.map(({ label, detail }) => `- ${label}${detail ? ` | ${detail}` : ''}`)].join('\n'),
};

const renderBlock = (block: AnswerBlock) => (renderers[block.type] as (value: AnswerBlock) => string)(block);

const renderExchange = (exchange: HistoryExchange) => {
  const seconds = exchange.responseMs === undefined ? '' : ` · ${(exchange.responseMs / 1000).toFixed(1)} s`;
  const answer = exchange.blocks?.length
    ? exchange.blocks.map(block => renderBlock(block as AnswerBlock)).join('\n\n')
    : (exchange.message ?? '');
  const steps = exchange.steps.length ? `**Pasos**\n\n${exchange.steps.map(step => `- ${step.text}`).join('\n')}` : '';
  return [`## ${exchange.prompt}`, `Estado: ${exchange.state}${seconds}`, steps, answer].filter(Boolean).join('\n\n');
};

export const renderEntry = (entry: HistoryEntry) => {
  const { date, time } = formatStamp(entry.createdAt);
  const source = entry.element?.source;
  const where = [source?.file, source?.line].filter(Boolean).join(':');
  const header = [
    `# ${entry.exchanges[0].prompt}`,
    `- Fecha: ${date} ${time}`,
    `- Tipo: ${entry.template}`,
    `- Estado: ${entry.state}`,
    entry.page && `- Página: ${entry.page}`,
    entry.element && `- Elemento: ${entry.element.tag}${entry.element.selector ? ` (${entry.element.selector})` : ''}`,
    entry.element?.text && `- Texto: ${entry.element.text}`,
    where && `- Código: ${where}`,
  ].filter(Boolean);
  return `${header.join('\n')}\n\n${entry.exchanges.map(renderExchange).join('\n\n')}\n`;
};
