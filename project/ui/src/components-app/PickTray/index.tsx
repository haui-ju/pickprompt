import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { draftStore } from '../../global-store/draft/draftStore';
import { useCanSendDrafts } from '../../global-store/draft/useCanSendDrafts';
import { useSendLabel } from '../../global-store/draft/useSendLabel';
import { useStore } from '../../lib/store';
import pickTrayCss from './PickTray.css';
import { registerStyles } from '../../lib/styles';
import { cancelPick } from '../../global-store/pick/cancelPick';
import { sendDrafts } from '../../global-store/request/sendDrafts';

registerStyles(pickTrayCss);

export const PickTray = () => {
  const count = useStore(draftStore, state => state.drafts.length);
  const listOpen = useStore(draftStore, state => state.listOpen);
  const hasText = useCanSendDrafts();
  const sendLabel = useSendLabel();

  if (!count) return null;

  return (
    <div class="surface pick-tray">
      <Button variant="ghost" aria-expanded={listOpen} onClick={() => draftStore.setState({ listOpen: !listOpen })}>
        {count} picks
        <Icon name="chevron" />
      </Button>
      <Button variant="ghost" onClick={cancelPick}>
        Vaciar
      </Button>
      <Button variant="solid" tone="brand" disabled={!hasText} onClick={sendDrafts}>
        {sendLabel}
      </Button>
    </div>
  );
};
