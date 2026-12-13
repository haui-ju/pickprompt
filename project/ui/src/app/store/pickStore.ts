import type { PickedElement } from '@pickprompt/common/pickedElement';
import { createStore } from 'zustand/vanilla';

import { collectFrames } from '../../element-source/collectFrames';
import { describeElement } from '../../pick/describeElement';
import { startPick } from '../../pick/startPick';
import { session } from './session';

interface PickState {
  picking: boolean;
  picked?: Element;
  target?: PickedElement;
  locating?: Promise<PickedElement['source']>;
  stop?: () => void;
  togglePick: () => void;
}

const locate = (element: Element) => {
  const frames = collectFrames(element);
  if (!frames.length) return undefined;
  return session.connection.locate(frames).catch(() => undefined);
};

const select = (element: Element) => {
  const described = describeElement(element);
  const locating = locate(element);
  pickStore.setState({ picked: element, target: described, picking: false, locating });
  void locating?.then(source => {
    if (source && pickStore.getState().picked === element) pickStore.setState({ target: { ...described, source } });
  });
};

export const pickStore = createStore<PickState>()((set, get) => ({
  picking: false,
  togglePick: () => {
    if (get().picking) {
      get().stop?.();
      return set({ picking: false });
    }
    set({ picking: true, stop: startPick(document, session.host, select) });
  },
}));
