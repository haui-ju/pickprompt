import type { PickedElement } from '@pickprompt/common/pickedElement';

import { readStyles } from '../../lib/pick';
import { stylesFor } from '../template/stylesFor';

export const completeTarget = (
  described: PickedElement,
  element: Element,
  template?: string,
  source?: PickedElement['source'],
) => {
  const styles = readStyles(element, stylesFor(template));
  return { ...described, ...(source && { source }), ...(styles && { styles }) };
};
