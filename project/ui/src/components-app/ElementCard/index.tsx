import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { placeNear } from '../../lib/geometry';
import { useElementRect } from '../common';
import { RequestStatus } from '../RequestStatus';
import { pickStore } from '../../global-store/pick/pickStore';
import { threadStore } from '../../global-store/thread/threadStore';
import { useStore } from '../../lib/store';
import elementCardCss from './ElementCard.css';
import { registerStyles } from '../../lib/styles';
import { outcomeStore } from '../../global-store/request/outcomeStore';
import { dismissOutcome } from '../../global-store/request/dismissOutcome';

registerStyles(elementCardCss);

const WIDTH = 340;
const MIN_HEIGHT = 96;

export const ElementCard = () => {
  const composing = useStore(pickStore, state => state.composing);
  const live = useStore(outcomeStore, state => state.live);
  const result = useStore(outcomeStore, state => state.result);
  const answering = useStore(threadStore, state => state.thread?.open);
  const target = useStore(outcomeStore, state => state.cardTarget);
  const rect = useElementRect(target);

  const running = live && !live.endedAt;

  if (composing || (answering && !running) || (!live && !result)) return null;

  return (
    <div
      class="surface element-card"
      style={
        rect && {
          top: 'auto',
          ...placeNear(rect, { width: window.innerWidth, height: window.innerHeight }, WIDTH, MIN_HEIGHT),
        }
      }
    >
      <RequestStatus />
      {!running && (
        <Button size="icon" variant="ghost" aria-label="Descartar" onClick={dismissOutcome}>
          <Icon name="close" />
        </Button>
      )}
    </div>
  );
};
