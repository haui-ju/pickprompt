import { Switch } from '../../components/Switch';
import { draftStore } from '../../global-store/draft/draftStore';
import { useStore } from '../../lib/store';
import pickOptionsCss from './PickOptions.css';
import { registerStyles } from '../../lib/styles';

registerStyles(pickOptionsCss);

export const PickOptions = () => {
  const mode = useStore(draftStore, state => state.mode);
  const queued = useStore(draftStore, state => state.queued);
  const { setMode } = draftStore.getState();

  return (
    <div class="pick-options">
      <Switch checked={mode === 'each'} onChange={each => setMode(each ? 'each' : 'single')}>
        Un mensaje por elemento
      </Switch>
      {mode === 'each' && (
        <Switch checked={queued} onChange={checked => draftStore.setState({ queued: checked })}>
          Enviar en cola
        </Switch>
      )}
    </div>
  );
};
