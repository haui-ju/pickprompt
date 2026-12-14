import type { PickedElement } from '@pickprompt/common/pickedElement';
import { createStore } from 'zustand/vanilla';

import { collectFrames } from '../../element-source/collectFrames';
import { MAX_ASIDE } from '../../pick/createLayers';
import { blockPressEvents } from '../../pick/blockPressEvents';
import { describeElement } from '../../pick/describeElement';
import { startPick } from '../../pick/startPick';
import type { Measurable } from '../../pick/rectOf';
import type { Found } from '../../selection/Found';
import { draftStore } from './draftStore';
import { saveEditing } from './saveEditing';
import { serverStore } from './serverStore';
import { session } from './session';
import { threadStore } from './threadStore';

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
  togglePick: () => void;
  toggleMulti: () => void;
  toggleArea: () => void;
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
  return `${depth}/${MAX_ASIDE} · ${serverStore.getState().shortcuts.through.name}: ${action}`;
};

const hover = (element?: Element, aside: Element[] = []) => {
  if (!element) return pickStore.setState({ hovered: undefined });
  const { hovered } = pickStore.getState();
  if (hovered?.element === element && hovered.aside.length === aside.length) return;
  const component = collectFrames(element)[0]?.component;
  const label = [element.tagName.toLowerCase(), component, layerHint(aside.length)].filter(Boolean).join(' · ');
  pickStore.setState({ hovered: { element, label, aside } });
};

const select = (element: Element, found?: Found) => {
  const described = describeElement(element, found?.selection);
  threadStore.getState().close();
  draftStore.setState({ editing: undefined });
  const locating = locate(element);
  pickStore.setState({
    picked: element,
    range: found?.range,
    box: found?.box,
    area: false,
    target: described,
    picking: false,
    composing: true,
    locating,
  });
  void locating?.then(source => {
    if (source && pickStore.getState().picked === element) pickStore.setState({ target: { ...described, source } });
  });
};

const pin = (element: Element, found?: Found) => {
  saveEditing();
  const locating = locate(element);
  draftStore.setState(state => ({
    drafts: [
      ...state.drafts,
      {
        element,
        target: describeElement(element, found?.selection),
        text: '',
        template: state.mode === 'single' ? state.drafts[0]?.template : undefined,
        attachments: [],
        locating,
      },
    ],
  }));
  void locating?.then(source => source && draftStore.getState().applySource(element, source));
  pickStore.setState({ composing: false });
  begin(true);
};

const begin = (multi: boolean) => {
  const { cancel } = pickStore.getState();
  const through = serverStore.getState().shortcuts.through.signature;
  const stop = startPick(document, session.host, multi ? pin : select, {
    hover,
    cancel: multi ? cancel : () => pickStore.setState({ picking: false }),
    through,
    drag: (start, end) => session.readSelection?.(start, end) ?? Promise.resolve(undefined),
  });
  pickStore.setState({ picking: true, multi, stop });
};

const beginArea = () => {
  const unblock = blockPressEvents(window, session.host);
  let cancelled = false;
  let stopDrawing: (() => void) | undefined;
  const stop = () => {
    cancelled = true;
    unblock();
    stopDrawing?.();
  };
  void session
    .drawArea?.({
      draw: box => pickStore.setState({ box }),
      done: found => select(found.element, found),
      cancel: () => pickStore.getState().cancel(),
    })
    .then(release => {
      unblock();
      if (cancelled) return release?.();
      if (!release) return pickStore.getState().cancel();
      stopDrawing = release;
    });
  pickStore.setState({ picking: true, multi: false, area: true, composing: false, stop });
};

export const pickStore = createStore<PickState>()((set, get) => ({
  picking: false,
  multi: false,
  area: false,
  composing: false,
  togglePick: () => {
    if (get().picking && !get().multi && !get().area) return get().cancel();
    get().cancel();
    begin(false);
    set({ composing: false });
  },
  toggleMulti: () => {
    if (get().multi) return get().cancel();
    get().cancel();
    begin(true);
    draftStore.setState({ listOpen: true });
  },
  toggleArea: () => {
    if (get().area) return get().cancel();
    get().cancel();
    beginArea();
  },
  cancel: () => {
    get().stop?.();
    draftStore.setState(
      get().multi ? { drafts: [], editing: undefined, listOpen: false, message: '' } : { editing: undefined },
    );
    set({
      picking: false,
      multi: false,
      area: false,
      composing: false,
      hovered: undefined,
      range: undefined,
      box: undefined,
    });
  },
}));
