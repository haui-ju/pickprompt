import type { PickedElement } from '@pickprompt/common/pickedElement';
import { createStore } from 'zustand/vanilla';

import { collectFrames } from '../../element-source/collectFrames';
import { MAX_ASIDE } from '../../pick/createLayers';
import { describeElement } from '../../pick/describeElement';
import { startPick } from '../../pick/startPick';
import { draftStore } from './draftStore';
import { serverStore } from './serverStore';
import { session } from './session';
import { threadStore } from './threadStore';

interface PickState {
  picking: boolean;
  composing: boolean;
  hovered?: { element: Element; label: string; aside: Element[] };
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

const layerHint = (depth: number) => {
  if (!depth) return undefined;
  const action = depth < MAX_ASIDE ? 'más abajo' : 'volver';
  return `${depth}/${MAX_ASIDE} · ${serverStore.getState().through.name}: ${action}`;
};

const hover = (element?: Element, aside: Element[] = []) => {
  if (!element) return pickStore.setState({ hovered: undefined });
  const { hovered } = pickStore.getState();
  if (hovered?.element === element && hovered.aside.length === aside.length) return;
  const component = collectFrames(element)[0]?.component;
  const label = [element.tagName.toLowerCase(), component, layerHint(aside.length)].filter(Boolean).join(' · ');
  pickStore.setState({ hovered: { element, label, aside } });
};

const select = (element: Element) => {
  const described = describeElement(element);
  threadStore.getState().close();
  draftStore.setState({ editing: undefined });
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
    const cancel = () => set({ picking: false });
    const through = serverStore.getState().through.signature;
    const stop = startPick(document, session.host, select, { hover, cancel, through });
    set({ picking: true, composing: false, stop });
  },
  cancel: () => {
    get().stop?.();
    draftStore.setState({ editing: undefined });
    set({ picking: false, composing: false, hovered: undefined });
  },
}));
