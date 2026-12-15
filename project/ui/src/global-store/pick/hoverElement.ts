import { collectFrames } from '../../lib/element-source';
import { MAX_ASIDE } from '../../lib/pick';
import { serverStore } from '../server/serverStore';
import { pickStore } from './pickStore';

const layerHint = (depth: number) => {
  if (!depth) return undefined;
  const action = depth < MAX_ASIDE ? 'más abajo' : 'volver';
  return `${depth}/${MAX_ASIDE} · ${serverStore.getState().shortcuts.through.name}: ${action}`;
};

export const hoverElement = (element?: Element, aside: Element[] = []) => {
  if (!element) return pickStore.setState({ hovered: undefined });
  const { hovered } = pickStore.getState();
  if (hovered?.element === element && hovered.aside.length === aside.length) return;
  const component = collectFrames(element)[0]?.component;
  const label = [element.tagName.toLowerCase(), component, layerHint(aside.length)].filter(Boolean).join(' · ');
  pickStore.setState({ hovered: { element, label, aside } });
};
