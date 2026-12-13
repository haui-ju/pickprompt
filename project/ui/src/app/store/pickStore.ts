import type { PickedElement } from '@pickprompt/common/pickedElement';
import { createStore } from 'zustand/vanilla';

import { collectFrames } from '../../element-source/collectFrames';
import { describeElement } from '../../pick/describeElement';
import { startPick } from '../../pick/startPick';
import { session } from './session';
import { threadStore } from './threadStore';

interface PickState {
  picking: boolean;
  composing: boolean;
  hovered?: { element: Element; label: string };
  picked?: Element;
  target?: PickedElement;
  locating?: Promise<PickedElement['source']>;
  stop?: () => void;
  togglePick: () => void;
  cancel: () => void;
}

const locate = (element: Element) => {
  const frames = collectFrames(element);
  if (!frames.length) return undefined;
  return session.connection.locate(frames).catch(() => undefined);
};

const hover = (element?: Element) => {
  if (element && pickStore.getState().hovered?.element === element) return;
  if (!element) return pickStore.setState({ hovered: undefined });
  const component = collectFrames(element)[0]?.component;
  const label = [element.tagName.toLowerCase(), component].filter(Boolean).join(' · ');
  pickStore.setState({ hovered: { element, label } });
};

const select = (element: Element) => {
  const described = describeElement(element);
  threadStore.getState().close();
  const locating = locate(element);
  pickStore.setState({ picked: element, target: described, picking: false, composing: true, locating });
  void locating?.then(source => {
    if (source && pickStore.getState().picked === element) pickStore.setState({ target: { ...described, source } });
  });
};

export const pickStore = createStore<PickState>()((set, get) => ({
  picking: false,
  composing: false,
  togglePick: () => {
    if (get().picking) return get().cancel();
    const stop = startPick(document, session.host, select, { hover, cancel: () => set({ picking: false }) });
    set({ picking: true, composing: false, stop });
  },
  cancel: () => {
    get().stop?.();
    set({ picking: false, composing: false, hovered: undefined });
  },
}));
