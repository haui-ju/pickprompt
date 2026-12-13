import { INSERT_TEMPLATE } from '@pickprompt/common/templateSummary';
import { useLayoutEffect } from 'preact/hooks';

import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { useDismiss } from '../../components/common';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { Tooltip } from '../../components/Tooltip';
import { formatTarget } from '../../pick/formatTarget';
import { placeNear } from '../geometry/placeNear';
import { useElementRect } from '../geometry/useElementRect';
import { AttachButtons, AttachmentChips } from '../Attachments';
import { addDraft } from '../store/addDraft';
import { draftStore } from '../store/draftStore';
import { pickStore } from '../store/pickStore';
import { requestStore } from '../store/requestStore';
import { selectedTemplate, templateStore } from '../store/templateStore';
import { useStore } from '../store/useStore';
import { PositionPicker } from '../PositionPicker';
import { TypePicker } from '../TypePicker';

const PLACEHOLDERS: Record<string, string> = { ask: '¿Qué quieres saber?', insert: '¿Qué quieres insertar?' };
const PLACEHOLDER = '¿Qué quieres cambiar?';

const WIDTH = 420;

const close = () => {
  draftStore.setState({ editing: undefined });
  pickStore.setState({ composing: false });
};

export const Composer = () => {
  const composing = useStore(pickStore, state => state.composing);
  const picked = useStore(pickStore, state => state.picked);
  const target = useStore(pickStore, state => state.target);
  const text = useStore(requestStore, state => state.text);
  const template = useStore(templateStore, state => selectedTemplate(state)?.key ?? '');
  const send = useStore(requestStore, state => state.send);
  const result = useStore(requestStore, state => state.result);
  const rect = useElementRect(composing ? picked : undefined);
  const box = useDismiss(composing, close);

  useLayoutEffect(() => {
    if (!composing) return;
    requestStore.getState().clearFinished();
    box.current?.querySelector('textarea')?.focus({ preventScroll: true });
  }, [composing, picked]);

  if (!composing || !target || !rect) return null;

  const focusField = () => box.current?.querySelector('textarea')?.focus({ preventScroll: true });
  const view = { width: window.innerWidth, height: window.innerHeight };
  const problem = result?.status === 'failed' || result?.status === 'sending';

  return (
    <div
      class="surface composer"
      role="group"
      aria-label="Pedido"
      tabIndex={-1}
      ref={box}
      style={placeNear(rect, view, WIDTH)}
    >
      <Field
        value={text}
        placeholder={PLACEHOLDERS[template] ?? PLACEHOLDER}
        onChange={value => requestStore.setState({ text: value })}
        onSubmit={send}
      />
      <AttachmentChips />
      <div class="composer-bar">
        <Chip tone="brand" variant="soft-outline">
          {target.tag}
        </Chip>
        <TypePicker onChoose={focusField} />
        {template === INSERT_TEMPLATE && <PositionPicker />}
        <AttachButtons />
        <Tooltip text="Guardar y elegir otro">
          <Button size="icon" variant="ghost" aria-label="Añadir otro" onClick={addDraft} disabled={!text.trim()}>
            <Icon name="plus" />
          </Button>
        </Tooltip>
        <Tooltip text="Enviar">
          <Button size="icon" variant="solid" tone="brand" aria-label="Enviar" onClick={send} disabled={!text.trim()}>
            <Icon name="send" />
          </Button>
        </Tooltip>
      </div>
      {problem && <div class={`status ${result.status}`}>{result.message}</div>}
      <div class="target">{formatTarget(target)}</div>
    </div>
  );
};
