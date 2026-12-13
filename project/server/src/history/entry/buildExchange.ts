import type { AnswerBlock, Span } from '@pickprompt/common/answerBlock';
import type { PromptEvent } from '@pickprompt/common/promptEvent';

import type { HistoryExchange } from './HistoryEntry';

const SUMMARY_BLOCKS: readonly AnswerBlock['type'][] = ['conclusion', 'text'];

const plain = (spans: Span[]) => spans.map(span => span.text).join('');

const summaryOf = (blocks: AnswerBlock[] = []) => {
  const block = blocks.find(candidate => SUMMARY_BLOCKS.includes(candidate.type));
  return block && 'content' in block ? plain(block.content) : undefined;
};

const filesOf = (blocks: AnswerBlock[] = []) => blocks.flatMap(block => (block.type === 'files' ? block.items : []));

export const buildExchange = (event: PromptEvent, previous?: HistoryExchange): HistoryExchange => ({
  id: event.id,
  prompt: event.prompt,
  replyTo: event.replyTo,
  retryOf: event.retryOf,
  position: event.position,
  state: event.state,
  createdAt: event.createdAt,
  deliveredAt: event.deliveredAt,
  repliedAt: event.repliedAt,
  responseMs: event.repliedAt === undefined ? undefined : event.repliedAt - event.createdAt,
  steps: previous?.steps ?? [],
  message: event.message,
  summary: event.state === 'error' ? undefined : summaryOf(event.blocks),
  reason: event.state === 'error' ? event.message : event.reason,
  blocks: event.blocks,
  files: filesOf(event.blocks),
});
