import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { placeNear } from '../geometry/placeNear';
import { useElementRect } from '../geometry/useElementRect';
import { RequestStatus } from '../RequestStatus';
import { pickStore } from '../store/pickStore';
import { requestStore } from '../store/requestStore';
import { threadStore } from '../store/threadStore';
import { useStore } from '../store/useStore';

const WIDTH = 340;
const MIN_HEIGHT = 96;

export const ElementCard = () => {
  const composing = useStore(pickStore, state => state.composing);
  const live = useStore(requestStore, state => state.live);
  const result = useStore(requestStore, state => state.result);
  const dismiss = useStore(requestStore, state => state.dismiss);
  const answering = useStore(threadStore, state => state.thread?.open);
  const target = useStore(requestStore, state => state.cardTarget);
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
        <Button size="icon" variant="ghost" aria-label="Descartar" onClick={dismiss}>
          <Icon name="close" />
        </Button>
      )}
    </div>
  );
};
