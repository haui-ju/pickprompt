import { Notice } from '../../../components/Notice';
import { LiveActivity } from '../../LiveActivity';
import { useStore } from '../../../lib/store';
import { AnswerBlocks } from '../../AnswerBlocks';
import type { ThreadEntry } from '../../../global-store/thread/ThreadEntry';
import answerEntryCss from './AnswerEntry.css';
import { registerStyles } from '../../../lib/styles';
import { outcomeStore } from '../../../global-store/request/outcomeStore';

registerStyles(answerEntryCss);

export const AnswerEntry = ({ entry: { id, question, status, message, blocks } }: { entry: ThreadEntry }) => {
  const live = useStore(outcomeStore, state => state.live);
  const liveId = useStore(outcomeStore, state => state.liveId);

  const answer = () => {
    if (!status && liveId !== id) return <p class="answer-text">En cola…</p>;
    if (!status) return live && <LiveActivity live={live} />;
    if (status === 'error') return <Notice tone="error">{message}</Notice>;
    if (!blocks) return <p class="answer-text">{message}</p>;
    return <AnswerBlocks blocks={blocks} />;
  };

  return (
    <section class="answer-entry">
      <p class="answer-question">{question}</p>
      {answer()}
    </section>
  );
};
