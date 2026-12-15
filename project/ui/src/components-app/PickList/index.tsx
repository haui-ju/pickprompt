import { INSERT_TEMPLATE } from '@pickprompt/common/templateSummary';
import { useRef, useState } from 'preact/hooks';

import { Button } from '../../components/Button';
import { DragGrip } from '../../components/DragGrip';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { IconAction } from '../../components/IconAction';
import { Tooltip } from '../../components/Tooltip';
import { type PanelPosition, toPanelStyle } from '../../lib/drag';
import { draftStore } from '../../global-store/draft/draftStore';
import { useCanSendDrafts } from '../../global-store/draft/useCanSendDrafts';
import { useSendLabel } from '../../global-store/draft/useSendLabel';
import { useStore } from '../../lib/store';
import { PickOptions } from '../PickOptions';
import { PositionPicker } from '../PositionPicker';
import { TargetLabel } from '../TargetLabel';
import { TypePicker } from '../TypePicker';
import pickListCss from './PickList.css';
import { registerStyles } from '../../lib/styles';
import { sendDrafts } from '../../global-store/request/sendDrafts';

registerStyles(pickListCss);

export const PickList = () => {
  const drafts = useStore(draftStore, state => state.drafts);
  const listOpen = useStore(draftStore, state => state.listOpen);
  const mode = useStore(draftStore, state => state.mode);
  const message = useStore(draftStore, state => state.message);
  const { update, remove, chooseCommonType } = draftStore.getState();
  const canSend = useCanSendDrafts();
  const sendLabel = useSendLabel();
  const box = useRef<HTMLDivElement>(null);
  const [moved, setMoved] = useState<PanelPosition>();

  if (!listOpen) return null;

  const sharedMessage = mode === 'single';

  return (
    <div class="surface pick-list" role="dialog" aria-label="Picks" ref={box} style={moved && toPanelStyle(moved)}>
      <header>
        <DragGrip box={box} onMove={setMoved} />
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
      {!drafts.length && <p class="pick-empty">Haz clic en los elementos de la página para añadirlos.</p>}
      <ol>
        {drafts.map((draft, index) => (
          <li key={index}>
            <b>{index + 1}</b>
            <div class="pick-fields">
              {!sharedMessage && (
                <Field
                  value={draft.text}
                  placeholder="¿Qué cambiar o preguntar?"
                  onChange={text => update(index, { text })}
                />
              )}
              <TargetLabel target={draft.target} element={draft.element} beside=".pick-list" />
              {!sharedMessage && (
                <TypePicker chosen={draft.template} onChoose={template => update(index, { template })} />
              )}
              {draft.template === INSERT_TEMPLATE && (
                <PositionPicker value={draft.position} onChange={position => update(index, { position })} />
              )}
            </div>
            <IconAction label={`Quitar pick ${index + 1}`} icon="close" onClick={() => remove(index)} />
          </li>
        ))}
      </ol>
      <PickOptions />
      {drafts.length > 0 && (
        <footer class="pick-footer">
          {sharedMessage && (
            <Field
              autoFocus
              value={message}
              placeholder="Mensaje"
              onChange={value => draftStore.setState({ message: value })}
              onSubmit={() => canSend && sendDrafts()}
            />
          )}
          {sharedMessage && <TypePicker chosen={drafts[0]?.template} onChoose={chooseCommonType} />}
          <Tooltip text={sendLabel}>
            <Button
              size="icon"
              variant="solid"
              tone="brand"
              aria-label="Enviar picks"
              disabled={!canSend}
              onClick={sendDrafts}
            >
              <Icon name="send" />
            </Button>
          </Tooltip>
        </footer>
      )}
    </div>
  );
};
