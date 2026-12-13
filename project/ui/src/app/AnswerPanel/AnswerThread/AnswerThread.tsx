import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { Notice } from '../../../components/Notice';
import { threadStore } from '../../store/threadStore';
import { useStore } from '../../store/useStore';
import { AnswerEntry } from '../AnswerEntry';
import type { ThreadEntry } from '../ThreadEntry';

export const AnswerThread = ({ entries }: { entries: ThreadEntry[] }) => {
  const openFile = useStore(threadStore, state => state.openFile);
  const [failed, setFailed] = useState<string>();
  const body = useRef<HTMLDivElement>(null);
  const latest = entries.at(-1);

  useLayoutEffect(() => {
    const scroller = body.current;
    const entry = scroller?.querySelector<HTMLElement>('.answer-entry:last-of-type');
    if (entries.length < 2 || !scroller || !entry) return;
    scroller.scrollTop = entry.offsetTop - scroller.offsetTop;
  }, [latest?.id, latest?.status]);

  const open = async (file: string, line?: number) => {
    const opened = await openFile(file, line);
    setFailed(opened ? undefined : file);
  };

  return (
    <div class="answer-body" ref={body}>
      {entries.map(entry => (
        <AnswerEntry key={entry.id} entry={entry} onOpen={open} />
      ))}
      {failed && <Notice tone="warning">No se pudo abrir en el editor: {failed}</Notice>}
    </div>
  );
};
