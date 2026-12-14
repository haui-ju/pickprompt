import type { LogEntry } from '@pickprompt/common/logLimits';
import type { PickedElement } from '@pickprompt/common/pickedElement';

import { describeOrigin } from '../pick/describeOrigin';

export interface MarkdownContext {
  message: string;
  target: PickedElement;
  logs?: LogEntry[];
}

const describeSelection = ({ selection }: PickedElement) => {
  if (selection?.kind === 'text') return `«${selection.text}»`;
  if (selection?.kind === 'area') {
    return `área ${selection.width}×${selection.height} (${selection.elements.map(item => `\`${item}\``).join(', ')})`;
  }
  return undefined;
};

/** The request as a markdown document to paste into another tool. */
export const buildMarkdown = ({ message, target, logs }: MarkdownContext) => {
  const selection = describeSelection(target);
  const lines = [
    '## Pedido',
    `- Elemento: <${target.tag}> en ${describeOrigin(target).path}`,
    `- Selector: \`${target.selector}\``,
    ...(selection ? [`- Selección: ${selection}`] : []),
    `- Mensaje: ${message.trim() || '…'}`,
  ];
  if (logs?.length) lines.push('', '### Logs', ...logs.map(({ level, text }) => `- [${level}] ${text}`));
  return lines.join('\n');
};
