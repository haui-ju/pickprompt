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

export const ElementCard = () => {
  const composing = useStore(pickStore, state => state.composing);
  const element = useStore(requestStore, state => state.cardElement);
  const live = useStore(requestStore, state => state.live);
  const result = useStore(requestStore, state => state.result);
  const dismiss = useStore(requestStore, state => state.dismiss);
  const answering = useStore(threadStore, state => state.thread?.open);
  const rect = useElementRect(element);

  if (composing || answering || (!live && !result)) return null;

  const view = { width: window.innerWidth, height: window.innerHeight };
  const running = live && !live.endedAt;

  return (
    <div
      class={`surface element-card ${rect ? '' : 'element-card-docked'}`}
      style={rect && placeNear(rect, view, WIDTH)}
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
