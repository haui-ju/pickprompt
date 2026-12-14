import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { RequestStatus } from '../RequestStatus';
import { pickStore } from '../store/pickStore';
import { requestStore } from '../store/requestStore';
import { threadStore } from '../store/threadStore';
import { useStore } from '../store/useStore';

export const ElementCard = () => {
  const composing = useStore(pickStore, state => state.composing);
  const live = useStore(requestStore, state => state.live);
  const result = useStore(requestStore, state => state.result);
  const dismiss = useStore(requestStore, state => state.dismiss);
  const answering = useStore(threadStore, state => state.thread?.open);

  const running = live && !live.endedAt;

  if (composing || (answering && !running) || (!live && !result)) return null;

  return (
    <div class="surface element-card">
      <RequestStatus />
      {!running && (
        <Button size="icon" variant="ghost" aria-label="Descartar" onClick={dismiss}>
          <Icon name="close" />
        </Button>
      )}
    </div>
  );
};
