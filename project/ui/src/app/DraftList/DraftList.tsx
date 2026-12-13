import { Button } from '../../components/Button';
import { IconAction } from '../../components/IconAction';
import { editDraft } from '../store/editDraft';
import { draftStore } from '../store/draftStore';
import { requestStore } from '../store/requestStore';
import { templateStore } from '../store/templateStore';
import { useStore } from '../store/useStore';

export const DraftList = () => {
  const drafts = useStore(draftStore, state => state.drafts);
  const templates = useStore(templateStore, state => state.templates);
  const { remove, moveUp } = draftStore.getState();
  const sendDrafts = useStore(requestStore, state => state.sendDrafts);

  if (!drafts.length) return null;

  return (
    <>
      {drafts.map((draft, index) => (
        <div key={index} class="queue-item">
          <button
            type="button"
            class="queue-text draft-open"
            aria-label={`Editar pick ${index + 1}`}
            onClick={() => editDraft(index)}
          >
            <small>
              Pick {index + 1} · {templates.find(item => item.key === draft.template)?.name ?? 'Normal'}
            </small>
            {draft.text}
          </button>
          {index > 0 && <IconAction label={`Subir pick ${index + 1}`} icon="chevron" onClick={() => moveUp(index)} />}
          <IconAction label={`Quitar pick ${index + 1}`} icon="close" onClick={() => remove(index)} />
        </div>
      ))}
      <Button variant="solid" tone="brand" onClick={sendDrafts}>
        Enviar {drafts.length === 1 ? 'el pick' : `${drafts.length} picks`}
      </Button>
    </>
  );
};
