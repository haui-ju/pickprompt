import type { AnswerBlock, Span } from '@pickprompt/common/answerBlock';

import { formatStamp } from '../store/formatStamp';
import type { HistoryEntry, HistoryExchange, HistoryPick } from './HistoryEntry';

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

const renderPick = ({ index, prompt, template, position, element, status, message }: HistoryPick) => {
  const kind = [template, position].filter(Boolean).join(', ');
  const where = [element.source?.file, element.source?.line].filter(Boolean).join(':');
  const outcome = [status, message].filter(Boolean).join(' — ');
  const detail = [`${element.tag}${element.selector ? ` (${element.selector})` : ''}`, where].filter(Boolean);
  const title = prompt ? `**${prompt}** ` : '';
  return `${index}. ${title}[${kind}]${outcome ? ` · ${outcome}` : ''}\n   ${detail.join(' · ')}`;
};

const renderExchange = (exchange: HistoryExchange, multi: boolean) => {
  const seconds = exchange.responseMs === undefined ? '' : ` · ${(exchange.responseMs / 1000).toFixed(1)} s`;
  const answer = exchange.blocks?.length
    ? exchange.blocks.map(block => renderBlock(block as AnswerBlock)).join('\n\n')
    : (exchange.message ?? '');
  const steps = exchange.steps.length ? `**Pasos**\n\n${exchange.steps.map(step => `- ${step.text}`).join('\n')}` : '';
  return [`## ${multi ? 'Respuesta' : exchange.prompt}`, `Estado: ${exchange.state}${seconds}`, steps, answer]
    .filter(Boolean)
    .join('\n\n');
};

export const renderEntry = (entry: HistoryEntry) => {
  const { date, time } = formatStamp(entry.createdAt);
  const source = entry.element?.source;
  const where = [source?.file, source?.line].filter(Boolean).join(':');
  const header = [
    `# ${entry.picks ? `${entry.picks.length} picks` : entry.exchanges[0].prompt}`,
    `- Fecha: ${date} ${time}`,
    `- Tipo: ${entry.template}`,
    `- Estado: ${entry.state}`,
    entry.page && `- Página: ${entry.page}`,
    entry.element && `- Elemento: ${entry.element.tag}${entry.element.selector ? ` (${entry.element.selector})` : ''}`,
    entry.element?.text && `- Texto: ${entry.element.text}`,
    where && `- Código: ${where}`,
    ...(entry.attachments ?? []).map(item => `- Adjunto${item.pick ? ` (pick ${item.pick})` : ''}: ${item.path}`),
  ].filter(Boolean);
  const picks = entry.picks ? `## Picks\n\n${entry.picks.map(renderPick).join('\n')}` : '';
  const body = [picks, ...entry.exchanges.map(exchange => renderExchange(exchange, Boolean(entry.picks)))]
    .filter(Boolean)
    .join('\n\n');
  return `${header.join('\n')}\n\n${body}\n`;
};
