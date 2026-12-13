import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { IconAction } from '../../components/IconAction';
import { Switch } from '../../components/Switch';
import { draftStore } from '../store/draftStore';
import { useStore } from '../store/useStore';
import { TargetLabel } from '../TargetLabel';
import { TypePicker } from '../TypePicker';

export const PickList = () => {
  const drafts = useStore(draftStore, state => state.drafts);
  const listOpen = useStore(draftStore, state => state.listOpen);
  const mode = useStore(draftStore, state => state.mode);
  const message = useStore(draftStore, state => state.message);
  const { update, remove, setMode } = draftStore.getState();

  if (!listOpen || !drafts.length) return null;

  return (
    <div class="surface pick-list" role="dialog" aria-label="Picks">
      <header>
        <strong>{drafts.length} picks</strong>
        <Switch checked={mode === 'each'} onChange={each => setMode(each ? 'each' : 'single')}>
          Un mensaje por elemento
        </Switch>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Cerrar lista"
          onClick={() => draftStore.setState({ listOpen: false })}
        >
          <Icon name="close" />
        </Button>
      </header>
      {mode === 'single' && (
        <div class="pick-message">
          <Field
            value={message}
            placeholder="Mensaje para todos los elementos"
            onChange={value => draftStore.setState({ message: value })}
          />
        </div>
      )}
      <ol>
        {drafts.map((draft, index) => (
          <li key={index}>
            <b>{index + 1}</b>
            <div class="pick-fields">
              {mode === 'each' && (
                <Field
                  value={draft.text}
                  placeholder="¿Qué cambiar o preguntar?"
                  onChange={text => update(index, { text })}
                />
              )}
              <TargetLabel target={draft.target} element={draft.element} />
              <TypePicker chosen={draft.template} onChoose={template => update(index, { template })} />
            </div>
            <IconAction label={`Quitar pick ${index + 1}`} icon="close" onClick={() => remove(index)} />
          </li>
        ))}
      </ol>
    </div>
  );
};
