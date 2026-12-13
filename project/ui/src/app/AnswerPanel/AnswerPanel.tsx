import { useDismiss } from '../../components/common';
import { placeNear } from '../geometry/placeNear';
import { threadStore } from '../store/threadStore';
import { useStore } from '../store/useStore';
import { AnswerFooter } from './AnswerFooter';
import { AnswerHeader } from './AnswerHeader';
import { AnswerThread } from './AnswerThread';

export const AnswerPanel = () => {
  const thread = useStore(threadStore, state => state.thread);
  const close = useStore(threadStore, state => state.close);
  const box = useDismiss(Boolean(thread?.open), close);

  if (!thread?.open) return null;

  const view = { width: window.innerWidth, height: window.innerHeight };

  return (
    <div
      class="surface answer-panel"
      role="dialog"
      aria-label="Respuesta"
      tabIndex={-1}
      ref={box}
      style={placeNear(thread.rect, view)}
    >
      <AnswerHeader target={thread.target} onClose={close} />
      <AnswerThread entries={thread.entries} />
      <AnswerFooter />
    </div>
  );
};
