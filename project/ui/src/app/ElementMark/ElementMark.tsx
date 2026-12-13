import { Highlight } from '../../components/Highlight';
import { requestStore } from '../store/requestStore';
import { useStore } from '../store/useStore';

const MARK_STATE = { done: 'done', answer: 'done', error: 'error' } as const;

export const ElementMark = () => {
  const mark = useStore(requestStore, state => state.mark);
  if (!mark) return null;
  return <Highlight rect={mark.rect} state={MARK_STATE[mark.status]} />;
};
