import type { PickedElement } from '@pickprompt/common/pickedElement';

const VISIBLE_LEVELS = 3;
const SEPARATOR = ' > ';
const QUOTE_LENGTH = 24;

export interface Origin {
  label: string;
  path: string;
}

const describeSelection = ({ selection }: PickedElement, place: string) => {
  if (selection?.kind === 'area') return `${selection.elements.length} elementos · ${place}`;
  if (selection) return `${place} · “${selection.text.slice(0, QUOTE_LENGTH)}”`;
  return place;
};

/** Short label and full path of a picked element: its source file when known, otherwise its last selector levels. */
export const describeOrigin = (target: PickedElement): Origin => {
  const { tag, selector, source } = target;
  if (source?.file) {
    const path = [source.file, source.line].filter(Boolean).join(':');
    return { label: `<${tag}> ${describeSelection(target, path)}`, path };
  }
  const levels = selector.split(SEPARATOR);
  const tail = levels.slice(-VISIBLE_LEVELS).join(SEPARATOR);
  const prefix = levels.length > VISIBLE_LEVELS ? `…${SEPARATOR}` : '';
  return { label: `<${tag}> ${describeSelection(target, `${prefix}${tail}`)}`, path: selector };
};
