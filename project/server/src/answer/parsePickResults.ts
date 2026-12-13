import { PICK_STATUSES, type PickResult, type PickStatus } from '@pickprompt/common/pickResult';

const BLOCK = /```picks[ \t]*\n([\s\S]*?)```[ \t]*\n?/;
const LINE = /^(\d+)\s+(\w+)\s*(?:\|\s*(.*))?$/;

const toResult = (line: string): PickResult | undefined => {
  const match = LINE.exec(line.trim());
  if (!match || !(PICK_STATUSES as readonly string[]).includes(match[2])) return undefined;
  return { index: Number(match[1]), status: match[2] as PickStatus, message: match[3]?.trim() || undefined };
};

/** Reads the `picks` block of a reply: the per-pick results and the message without that block. */
export const parsePickResults = (message: string) => {
  const block = BLOCK.exec(message);
  if (!block) return { results: [], message };
  const results = block[1].split('\n').flatMap(line => toResult(line) ?? []);
  return {
    results,
    message: message
      .replace(BLOCK, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim(),
  };
};
