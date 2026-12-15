import type { PickedElement } from '@pickprompt/common/pickedElement';
import type { Selection } from '@pickprompt/common/selectionSchema';

import { buildSelector } from './buildSelector';

const MAX_TEXT = 80;
const MAX_CLASSES = 10;

export const describeElement = (element: Element, selection?: Selection): PickedElement => {
  const text = element.textContent?.replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
  const classes = [...element.classList].slice(0, MAX_CLASSES);
  return {
    tag: element.tagName.toLowerCase(),
    selector: buildSelector(element),
    text: text || undefined,
    classes: classes.length ? classes : undefined,
    selection,
  };
};
