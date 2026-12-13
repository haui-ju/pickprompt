import { Notice } from '../../../components/Notice';
import { LiveActivity } from '../../LiveActivity';
import { requestStore } from '../../store/requestStore';
import { useStore } from '../../store/useStore';
import { AnswerBlockView } from '../blocks/AnswerBlockView';
import type { ThreadEntry } from '../ThreadEntry';

export interface AnswerEntryProps {
  entry: ThreadEntry;
  onOpen: (file: string, line?: number) => void;
}

export const AnswerEntry = ({ entry: { id, question, status, message, blocks }, onOpen }: AnswerEntryProps) => {
  const live = useStore(requestStore, state => state.live);
  const liveId = useStore(requestStore, state => state.liveId);

  const answer = () => {
    if (!status && liveId !== id) return <p class="answer-text">En cola…</p>;
    if (!status) return live && <LiveActivity live={live} />;
    if (status === 'error') return <Notice tone="error">{message}</Notice>;
    if (!blocks) return <p class="answer-text">{message}</p>;
    return blocks.map((block, index) => <AnswerBlockView key={index} block={block} onOpen={onOpen} />);
  };

  return (
    <section class="answer-entry">
      <p class="answer-question">{question}</p>
      {answer()}
    </section>
  );
};
