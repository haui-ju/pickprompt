import { MAX_SELECTED_TEXT } from '@pickprompt/common/selectionLimits';

import type { Point } from '../pick/createLayers';
import type { Found } from './Found';

const caretAt = (doc: Document, { x, y }: Point) => {
  const position = doc.caretPositionFromPoint?.(x, y);
  if (position) return { node: position.offsetNode, offset: position.offset };
  const range = doc.caretRangeFromPoint?.(x, y);
  return range && { node: range.startContainer, offset: range.startOffset };
};

const toElement = (node: Node) => (node instanceof Element ? node : node.parentElement);

/** Reads the text between two page points as a range; undefined when there is no text between them. */
export const readTextSelection = (doc: Document, start: Point, end: Point): Found | undefined => {
  const from = caretAt(doc, start);
  const to = caretAt(doc, end);
  if (!from || !to) return undefined;
  const range = doc.createRange();
  range.setStart(from.node, from.offset);
  range.setEnd(to.node, to.offset);
  if (range.collapsed) {
    range.setStart(to.node, to.offset);
    range.setEnd(from.node, from.offset);
  }
  const text = range.toString().replace(/\s+/g, ' ').trim().slice(0, MAX_SELECTED_TEXT);
  const element = toElement(range.commonAncestorContainer);
  return text && element ? { element, selection: { kind: 'text', text }, range } : undefined;
};
