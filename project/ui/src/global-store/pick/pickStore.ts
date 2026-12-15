import type { PickedElement } from '@pickprompt/common/pickedElement';
import { createStore } from 'zustand/vanilla';

import type { Measurable } from '../../lib/geometry';

interface PickState {
  picking: boolean;
  multi: boolean;
  area: boolean;
  composing: boolean;
  hovered?: { element: Element; label: string; aside: Element[] };
  picked?: Element;
  range?: Range;
  box?: Measurable;
  target?: PickedElement;
  locating?: Promise<PickedElement['source']>;
  stop?: () => void;
}

export const pickStore = createStore<PickState>()(() => ({
  picking: false,
  multi: false,
  area: false,
  composing: false,
}));
