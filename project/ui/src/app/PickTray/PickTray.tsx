import { Button } from '../../components/Button';
import { draftStore, writtenDrafts } from '../store/draftStore';
import { requestStore } from '../store/requestStore';
import { pickStore } from '../store/pickStore';
import { useStore } from '../store/useStore';

export const PickTray = () => {
  const count = useStore(draftStore, state => state.drafts.length);
  const listOpen = useStore(draftStore, state => state.listOpen);
  const hasText = useStore(draftStore, () => writtenDrafts().length > 0);
  const sendDrafts = useStore(requestStore, state => state.sendDrafts);

  if (!count) return null;

  return (
    <div class="surface pick-tray">
      <Button variant="ghost" aria-expanded={listOpen} onClick={() => draftStore.setState({ listOpen: !listOpen })}>
        {count} picks {listOpen ? '▾' : '▴'}
      </Button>
      <Button variant="ghost" onClick={() => pickStore.getState().cancel()}>
        Vaciar
      </Button>
      <Button variant="solid" tone="brand" disabled={!hasText} onClick={sendDrafts}>
        Enviar todo
      </Button>
    </div>
  );
};
