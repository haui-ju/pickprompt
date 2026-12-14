import { Highlight } from '../../components/Highlight';
import { useElementRect } from '../geometry/useElementRect';
import { pickStore } from '../store/pickStore';
import { requestStore, type NumberedMark as NumberedMarkProps, type SentRequest } from '../store/requestStore';
import { useStore } from '../store/useStore';

const MARK_STATE = { done: 'done', answer: 'done', question: 'done', error: 'error', partial: 'error' } as const;

const NumberedMark = ({ element, label, state }: NumberedMarkProps) => {
  const rect = useElementRect(element);
  return rect && <Highlight rect={rect} state={state} label={label} />;
};

interface LoadingTarget {
  element: Element;
  label?: string;
}

const LoadingMark = ({ element, label }: LoadingTarget) => {
  const rect = useElementRect(element);
  return rect && <Highlight rect={rect} state="loading" label={label} />;
};

const WaitingMark = ({ element }: LoadingTarget) => {
  const rect = useElementRect(element);
  return rect && <Highlight rect={rect} state="aside" />;
};

const loadingTargets = (request: SentRequest | undefined, fallback: Element | undefined): LoadingTarget[] => {
  if (request?.picks) return request.picks.map(({ element }, index) => ({ element, label: String(index + 1) }));
  const element = request?.element ?? fallback;
  return element ? [{ element }] : [];
};

export const ElementMark = () => {
  const mark = useStore(requestStore, state => state.mark);
  const working = useStore(requestStore, state => state.cardElement);
  const composing = useStore(pickStore, state => state.composing);
  const picked = useStore(pickStore, state => state.picked);
  const selected = useElementRect(composing ? picked : undefined);
  const running = useStore(requestStore, state => state.live && !state.live.endedAt);
  const request = useStore(requestStore, state => state.requests.find(item => item.id === state.liveId));
  const waitingElements = useStore(requestStore, state =>
    state.queue.waiting.flatMap(id => state.requests.find(item => item.id === id)?.element ?? []),
  );
  const marked = useElementRect(mark?.element);
  const pickMarks = useStore(requestStore, state => state.pickMarks);

  return (
    <>
      {selected && <Highlight rect={selected} state="hover" />}
      {running && loadingTargets(request, working).map((target, index) => <LoadingMark key={index} {...target} />)}
      {waitingElements.map((element, index) => (
        <WaitingMark key={index} element={element} />
      ))}
      {mark && marked && <Highlight rect={marked} state={MARK_STATE[mark.status]} />}
      {pickMarks?.map(item => (
        <NumberedMark key={item.label} {...item} />
      ))}
    </>
  );
};
