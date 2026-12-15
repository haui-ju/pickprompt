import { Highlight } from '../../components/Highlight';
import { rectOf } from '../../lib/geometry';
import { useElementRect } from '../common';
import { pickStore } from '../../global-store/pick/pickStore';
import { useStore } from '../../lib/store';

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
