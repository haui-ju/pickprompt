import { Highlight } from '../../components/Highlight';
import { useElementRect } from '../geometry/useElementRect';
import { pickStore } from '../store/pickStore';
import { requestStore } from '../store/requestStore';
import { useStore } from '../store/useStore';

const MARK_STATE = { done: 'done', answer: 'done', question: 'done', error: 'error' } as const;

export const ElementMark = () => {
  const mark = useStore(requestStore, state => state.mark);
  const live = useStore(requestStore, state => state.live);
  const working = useStore(requestStore, state => state.cardElement);
  const composing = useStore(pickStore, state => state.composing);
  const picked = useStore(pickStore, state => state.picked);
  const selected = useElementRect(composing ? picked : undefined);
  const loading = useElementRect(live && !live.endedAt ? working : undefined);
  const marked = useElementRect(mark?.element);

  return (
    <>
      {selected && <Highlight rect={selected} state="hover" />}
      {loading && <Highlight rect={loading} state="loading" />}
      {mark && marked && <Highlight rect={marked} state={MARK_STATE[mark.status]} />}
    </>
  );
};
