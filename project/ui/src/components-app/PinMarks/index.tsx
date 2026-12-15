import { Pin } from '../../components/Pin';
import { useElementRect } from '../common';
import { draftStore } from '../../global-store/draft/draftStore';
import { textOf } from '../../global-store/draft/textOf';
import { editDraft } from '../../global-store/draft/editDraft';
import { pinHover } from '../../global-store/composer/pinHover';
import { useStore } from '../../lib/store';
import pinMarksCss from './PinMarks.css';
import { registerStyles } from '../../lib/styles';

registerStyles(pinMarksCss);

const PIN_OFFSET = 12;

const PinMark = ({ index }: { index: number }) => {
  const draft = useStore(draftStore, state => state.drafts[index]);
  const text = useStore(draftStore, state => textOf(state, index));
  const rect = useElementRect(draft.element);
  if (!rect) return null;
  return (
    <button
      type="button"
      class="pin-mark"
      aria-label={`Pick ${index + 1}`}
      style={{ left: `${rect.left + rect.width - PIN_OFFSET}px`, top: `${rect.top - PIN_OFFSET}px` }}
      onPointerEnter={() => {
        pinHover.hold();
        editDraft(index);
      }}
      onPointerLeave={pinHover.release}
    >
      <Pin empty={!text.trim()}>{index + 1}</Pin>
    </button>
  );
};

export const PinMarks = () => {
  const count = useStore(draftStore, state => state.drafts.length);
  const hidden = useStore(draftStore, state => state.pinsHidden);
  if (hidden) return null;
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <PinMark key={index} index={index} />
      ))}
    </>
  );
};
