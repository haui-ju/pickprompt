import { useLayoutEffect, useRef } from 'preact/hooks';

import { AnswerEntry } from '../AnswerEntry';
import type { ThreadEntry } from '../../../global-store/thread/ThreadEntry';
import answerThreadCss from './AnswerThread.css';
import { registerStyles } from '../../../lib/styles';

registerStyles(answerThreadCss);

export const AnswerThread = ({ entries }: { entries: ThreadEntry[] }) => {
  const body = useRef<HTMLDivElement>(null);
  const latest = entries.at(-1);

  useLayoutEffect(() => {
    const scroller = body.current;
    const entry = scroller?.querySelector<HTMLElement>('.answer-entry:last-of-type');
    if (entries.length < 2 || !scroller || !entry) return;
    scroller.scrollTop = entry.offsetTop - scroller.offsetTop;
  }, [latest?.id, latest?.status]);

  return (
    <div class="answer-body" ref={body}>
      {entries.map(entry => (
        <AnswerEntry key={entry.id} entry={entry} />
      ))}
    </div>
  );
};
