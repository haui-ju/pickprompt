import { Highlight } from '../../components/Highlight';
import { rectOf } from '../../pick/rectOf';
import { useElementRect } from '../geometry/useElementRect';
import { pickStore } from '../store/pickStore';
import { useStore } from '../store/useStore';

export const HoverHighlight = () => {
  const hovered = useStore(pickStore, state => state.hovered);
  const rect = useElementRect(hovered?.element);
  if (!hovered || !rect) return null;
  return (
    <>
      {hovered.aside.map((element, index) => (
        <Highlight key={index} rect={rectOf(element)} state="aside" />
      ))}
      <Highlight rect={rect} state="hover" label={hovered.label} />
    </>
  );
};
