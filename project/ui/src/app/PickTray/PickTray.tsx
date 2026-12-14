import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { draftStore } from '../store/draftStore';
import { requestStore } from '../store/requestStore';
import { pickStore } from '../store/pickStore';
import { useCanSendDrafts } from '../store/useCanSendDrafts';
import { useSendLabel } from '../store/useSendLabel';
import { useStore } from '../store/useStore';

export const PickTray = () => {
  const count = useStore(draftStore, state => state.drafts.length);
  const listOpen = useStore(draftStore, state => state.listOpen);
  const hasText = useCanSendDrafts();
  const sendLabel = useSendLabel();
  const sendDrafts = useStore(requestStore, state => state.sendDrafts);

  if (!count) return null;

  return (
    <div class="surface pick-tray">
      <Button variant="ghost" aria-expanded={listOpen} onClick={() => draftStore.setState({ listOpen: !listOpen })}>
        {count} picks
        <Icon name="chevron" />
      </Button>
      <Button variant="ghost" onClick={() => pickStore.getState().cancel()}>
        Vaciar
      </Button>
      <Button variant="solid" tone="brand" disabled={!hasText} onClick={sendDrafts}>
        {sendLabel}
      </Button>
    </div>
  );
};
