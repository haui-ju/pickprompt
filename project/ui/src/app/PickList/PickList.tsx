import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { IconAction } from '../../components/IconAction';
import { formatTarget } from '../../pick/formatTarget';
import { draftStore } from '../store/draftStore';
import { useStore } from '../store/useStore';
import { TypePicker } from '../TypePicker';

export const PickList = () => {
  const drafts = useStore(draftStore, state => state.drafts);
  const listOpen = useStore(draftStore, state => state.listOpen);
  const { update, remove } = draftStore.getState();

  if (!listOpen || !drafts.length) return null;

  return (
    <div class="surface pick-list" role="dialog" aria-label="Picks">
      <header>
        <strong>{drafts.length} picks</strong>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Cerrar lista"
          onClick={() => draftStore.setState({ listOpen: false })}
        >
          <Icon name="close" />
        </Button>
      </header>
      <ol>
        {drafts.map((draft, index) => (
          <li key={index}>
            <b>{index + 1}</b>
            <div class="pick-fields">
              <Field
                value={draft.text}
                placeholder="¿Qué cambiar o preguntar?"
                onChange={text => update(index, { text })}
              />
              <span>{formatTarget(draft.target)}</span>
              <TypePicker chosen={draft.template} onChoose={template => update(index, { template })} />
            </div>
            <IconAction label={`Quitar pick ${index + 1}`} icon="close" onClick={() => remove(index)} />
          </li>
        ))}
      </ol>
    </div>
  );
};
