import type { PickedElement } from '@pickprompt/common/pickedElement';

const VISIBLE_LEVELS = 3;
const SEPARATOR = ' > ';

export interface Origin {
  label: string;
  path: string;
}

/** Short label and full path of a picked element: its source file when known, otherwise its last selector levels. */
export const describeOrigin = ({ tag, selector, source }: PickedElement): Origin => {
  if (source?.file) {
    const path = [source.file, source.line].filter(Boolean).join(':');
    return { label: `<${tag}> ${path}`, path };
  }
  const levels = selector.split(SEPARATOR);
  const tail = levels.slice(-VISIBLE_LEVELS).join(SEPARATOR);
  return { label: `<${tag}> ${levels.length > VISIBLE_LEVELS ? `…${SEPARATOR}` : ''}${tail}`, path: selector };
};
