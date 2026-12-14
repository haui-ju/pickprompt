import type { Measurable } from '../../pick/rectOf';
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
  element: Measurable;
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

const loadingTargets = (request: SentRequest | undefined, fallback: Measurable | undefined): LoadingTarget[] => {
  if (request?.picks) return request.picks.map(({ element }, index) => ({ element, label: String(index + 1) }));
  const element = request?.box ?? request?.element ?? fallback;
  return element ? [{ element }] : [];
};

const TextMark = ({ range, element }: { range: Range; element: Element }) => {
  useElementRect(element);
  return [...range.getClientRects()].map((rect, index) => <Highlight key={index} rect={rect} state="text" />);
};

const AreaMark = ({ box }: { box: Measurable }) => {
  const rect = useElementRect(box);
  return (
    rect && <Highlight rect={rect} state="insert" label={`${Math.round(rect.width)} × ${Math.round(rect.height)} px`} />
  );
};

export const ElementMark = () => {
  const mark = useStore(requestStore, state => state.mark);
  const working = useStore(requestStore, state => state.cardTarget);
  const composing = useStore(pickStore, state => state.composing);
  const picking = useStore(pickStore, state => state.picking);
  const picked = useStore(pickStore, state => state.picked);
  const range = useStore(pickStore, state => state.range);
  const box = useStore(pickStore, state => state.box);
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
      {box && (picking || composing) && <AreaMark box={box} />}
      {selected && !range && !box && <Highlight rect={selected} state="hover" />}
      {composing && range && picked && <TextMark range={range} element={picked} />}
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
