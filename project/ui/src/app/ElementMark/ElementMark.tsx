import { Highlight } from '../../components/Highlight';
import { draftStore } from '../store/draftStore';
import { useElementRect } from '../geometry/useElementRect';
import { pickStore } from '../store/pickStore';
import { requestStore, type NumberedMark as NumberedMarkProps } from '../store/requestStore';
import { useStore } from '../store/useStore';

const MARK_STATE = { done: 'done', answer: 'done', question: 'done', error: 'error', partial: 'error' } as const;

const NumberedMark = ({ element, label, state }: NumberedMarkProps) => {
  const rect = useElementRect(element);
  return rect && <Highlight rect={rect} state={state} label={label} />;
};

export const ElementMark = () => {
  const mark = useStore(requestStore, state => state.mark);
  const live = useStore(requestStore, state => state.live);
  const working = useStore(requestStore, state => state.cardElement);
  const composing = useStore(pickStore, state => state.composing);
  const picked = useStore(pickStore, state => state.picked);
  const selected = useElementRect(composing ? picked : undefined);
  const loading = useElementRect(live && !live.endedAt ? working : undefined);
  const marked = useElementRect(mark?.element);
  const drafts = useStore(draftStore, state => state.drafts);
  const pickMarks = useStore(requestStore, state => state.pickMarks);

  return (
    <>
      {selected && <Highlight rect={selected} state="hover" />}
      {loading && <Highlight rect={loading} state="loading" />}
      {mark && marked && <Highlight rect={marked} state={MARK_STATE[mark.status]} />}
      {drafts.map(({ element }, index) => (
        <NumberedMark key={index} element={element} label={String(index + 1)} state="insert" />
      ))}
      {pickMarks?.map(item => (
        <NumberedMark key={item.label} {...item} />
      ))}
    </>
  );
};
