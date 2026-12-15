import type { Measurable } from '../../lib/geometry';
import { Highlight } from '../../components/Highlight';
import { useElementRect } from '../common';
import { pickStore } from '../../global-store/pick/pickStore';
import { useStore } from '../../lib/store';
import { outcomeStore } from '../../global-store/request/outcomeStore';
import { requestStore } from '../../global-store/request/requestStore';
import type { NumberedMark as NumberedMarkProps } from '../../global-store/request/NumberedMark';
import type { SentRequest } from '../../global-store/request/SentRequest';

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
  const mark = useStore(outcomeStore, state => state.mark);
  const working = useStore(outcomeStore, state => state.cardTarget);
  const composing = useStore(pickStore, state => state.composing);
  const picking = useStore(pickStore, state => state.picking);
  const picked = useStore(pickStore, state => state.picked);
  const range = useStore(pickStore, state => state.range);
  const box = useStore(pickStore, state => state.box);
  const selected = useElementRect(composing ? picked : undefined);
  const running = useStore(outcomeStore, state => state.live && !state.live.endedAt);
  const requests = useStore(requestStore, state => state.requests);
  const liveId = useStore(outcomeStore, state => state.liveId);
  const request = requests.find(item => item.id === liveId);
  const waitingElements = useStore(requestStore, state =>
    state.queue.waiting.flatMap(id => state.requests.find(item => item.id === id)?.element ?? []),
  );
  const marked = useElementRect(mark?.element);
  const pickMarks = useStore(outcomeStore, state => state.pickMarks);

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
