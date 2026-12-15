import type { Selection } from '@pickprompt/common/selectionSchema';

import type { Measurable } from '../geometry';

export interface Found {
  element: Element;
  selection: Selection;
  range?: Range;
  box?: Measurable;
}
