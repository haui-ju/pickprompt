import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { useDismiss } from '../../components/common';
import { Field } from '../../components/Field';
import type { Rect } from '../../components/Highlight';
import { Icon } from '../../components/Icon';
import { Notice } from '../../components/Notice';
import { LiveActivity } from '../LiveActivity';
import type { Live } from '../LiveActivity/addActivity';
import { AnswerBlockView } from './blocks/AnswerBlockView';
import { placeNear } from './placeNear';
import type { ThreadEntry } from './ThreadEntry';

export interface AnswerPanelProps {
  rect: Rect;
  tag: string;
  title: string;
  location: string;
  entries: ThreadEntry[];
  live?: Live;
  onAsk: (question: string) => void;
  onOpen: (file: string, line?: number) => Promise<boolean>;
  onClose: () => void;
}

export const AnswerPanel = ({
  rect,
  tag,
  title,
  location,
  entries,
  live,
  onAsk,
  onOpen,
  onClose,
}: AnswerPanelProps) => {
  const box = useDismiss(true, onClose);
  const [text, setText] = useState('');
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
    const opened = await onOpen(file, line);
    setFailed(opened ? undefined : file);
  };

  const ask = () => {
    if (!text.trim()) return;
    onAsk(text);
    setText('');
  };

  const view = { width: window.innerWidth, height: window.innerHeight };

  return (
    <div
      class="surface answer-panel"
      role="dialog"
      aria-label="Respuesta"
      tabIndex={-1}
      ref={box}
      style={placeNear(rect, view)}
    >
      <header class="answer-header">
        <Chip tone="brand" variant="soft-outline">
          {tag}
        </Chip>
        <div class="answer-title">
          <strong>{title}</strong>
          <small>{location}</small>
        </div>
        <Button size="icon" variant="ghost" aria-label="Cerrar" onClick={onClose}>
          <Icon name="close" />
        </Button>
      </header>
      <div class="answer-body" ref={body}>
        {entries.map(entry => (
          <section key={entry.id} class="answer-entry">
            <p class="answer-question">{entry.question}</p>
            {!entry.status && live && <LiveActivity live={live} />}
            {entry.status === 'error' && <Notice tone="error">{entry.message}</Notice>}
            {entry.status !== 'error' &&
              (entry.blocks?.map((block, index) => <AnswerBlockView key={index} block={block} onOpen={open} />) ??
                (entry.status && <p class="answer-text">{entry.message}</p>))}
          </section>
        ))}
        {failed && <Notice tone="warning">No se pudo abrir en el editor: {failed}</Notice>}
      </div>
      <footer class="answer-footer">
        <Field value={text} placeholder="Seguir preguntando…" onChange={setText} onSubmit={ask} />
        <Button
          size="icon"
          variant="solid"
          tone="brand"
          aria-label="Preguntar más"
          onClick={ask}
          disabled={!text.trim()}
        >
          <Icon name="send" />
        </Button>
      </footer>
    </div>
  );
};
