import { Highlight } from '../../components/Highlight';
import { useElementRect } from '../geometry/useElementRect';
import { pickStore } from '../store/pickStore';
import { useStore } from '../store/useStore';

export const HoverHighlight = () => {
  const hovered = useStore(pickStore, state => state.hovered);
  const rect = useElementRect(hovered?.element);
  if (!hovered || !rect) return null;
  return <Highlight rect={rect} state="hover" label={hovered.label} />;
};
