import { useLayoutEffect, useState } from 'preact/hooks';

import { DragGrip } from '../../components/DragGrip';
import { useDismiss } from '../../components/common';
import { type PanelPosition, toPanelStyle } from '../../lib/drag';
import { placeNear } from '../../lib/geometry';
import { threadStore } from '../../global-store/thread/threadStore';
import { useStore } from '../../lib/store';
import { AnswerFooter } from './AnswerFooter';
import { AnswerHeader } from './AnswerHeader';
import { AnswerThread } from './AnswerThread';
import answerPanelCss from './AnswerPanel.css';
import { registerStyles } from '../../lib/styles';

registerStyles(answerPanelCss);

const ANSWER_WIDTH = 460;
const ANSWER_MIN_HEIGHT = 480;
const MAX_HEIGHT = 720;
const EDGE = 8;

const movedStyle = (moved: PanelPosition) => ({
  ...toPanelStyle(moved),
  maxHeight: `min(${MAX_HEIGHT}px, calc(100vh - ${moved.top + EDGE}px))`,
});

export const AnswerPanel = () => {
  const thread = useStore(threadStore, state => state.thread);
  const close = useStore(threadStore, state => state.close);
  const box = useDismiss(Boolean(thread?.open), close);
  const [moved, setMoved] = useState<PanelPosition>();

  useLayoutEffect(() => setMoved(undefined), [thread?.open, thread?.target]);

  if (!thread?.open) return null;

  const view = { width: window.innerWidth, height: window.innerHeight };

  return (
    <div
      class="surface answer-panel"
      role="dialog"
      aria-label="Respuesta"
      tabIndex={-1}
      ref={box}
      style={{ ...placeNear(thread.rect, view, ANSWER_WIDTH, ANSWER_MIN_HEIGHT), ...(moved && movedStyle(moved)) }}
    >
      <DragGrip box={box} onMove={setMoved} />
      <AnswerHeader target={thread.target} onClose={close} />
      <AnswerThread entries={thread.entries} />
      <AnswerFooter />
    </div>
  );
};
