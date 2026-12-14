import { INSERT_TEMPLATE } from '@pickprompt/common/templateSummary';
import { useLayoutEffect, useState } from 'preact/hooks';

import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { DragGrip } from '../../components/DragGrip';
import { useDismiss } from '../../components/common';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { IconAction } from '../../components/IconAction';
import { Tooltip } from '../../components/Tooltip';
import { chipLabel } from '../../pick/chipLabel';
import { toPanelStyle, type PanelPosition } from '../../drag/startPanelDrag';
import { placeNear } from '../geometry/placeNear';
import { useElementRect } from '../geometry/useElementRect';
import { AttachButtons, AttachmentChips } from '../Attachments';
import { LogsRow } from '../LogsRow';
import { copyContext } from '../store/copyContext';
import { closeComposer } from '../store/closeComposer';
import { draftStore } from '../store/draftStore';
import { logStore } from '../store/logStore';
import { pickStore } from '../store/pickStore';
import { pinHover } from '../store/pinHover';
import { requestStore } from '../store/requestStore';
import { selectedTemplate, templateStore } from '../store/templateStore';
import { useStore } from '../store/useStore';
import { PickOptions } from '../PickOptions';
import { PositionPicker } from '../PositionPicker';
import { TargetLabel } from '../TargetLabel';
import { TypePicker } from '../TypePicker';

const PLACEHOLDERS: Record<string, string> = { ask: '¿Qué quieres saber?', insert: '¿Qué quieres insertar?' };
const PLACEHOLDER = '¿Qué quieres cambiar?';

const WIDTH = 420;

export const Composer = () => {
  const composing = useStore(pickStore, state => state.composing);
  const picked = useStore(pickStore, state => state.picked);
  const logsOn = useStore(logStore, state => state.enabled);
  const area = useStore(pickStore, state => state.box);
  const target = useStore(pickStore, state => state.target);
  const text = useStore(requestStore, state => state.text);
  const template = useStore(templateStore, state => selectedTemplate(state)?.key ?? '');
  const send = useStore(requestStore, state => state.send);
  const position = useStore(requestStore, state => state.position);
  const result = useStore(requestStore, state => state.result);
  const rect = useElementRect(composing ? (area ?? picked) : undefined);
  const editing = useStore(draftStore, state => state.editing);
  const chosen = useStore(templateStore, state => state.chosen);
  const box = useDismiss(composing, closeComposer);
  const [moved, setMoved] = useState<PanelPosition>();

  useLayoutEffect(() => {
    if (!composing) return;
    setMoved(undefined);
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
      style={{ ...placeNear(rect, view, WIDTH), ...(moved && toPanelStyle(moved)) }}
      onPointerEnter={editing === undefined ? undefined : pinHover.hold}
      onPointerLeave={editing === undefined ? undefined : pinHover.release}
    >
      <DragGrip box={box} onMove={setMoved} />
      <Field
        value={text}
        placeholder={PLACEHOLDERS[template] ?? PLACEHOLDER}
        onChange={value => requestStore.setState({ text: value })}
        onSubmit={editing === undefined ? send : closeComposer}
      />
      <AttachmentChips />
      <LogsRow />
      <div class="composer-bar">
        <Chip tone="brand" variant="soft-outline">
          {editing === undefined ? chipLabel(target) : `${editing + 1} · ${chipLabel(target)}`}
        </Chip>
        <TypePicker
          chosen={chosen}
          onChoose={key => {
            templateStore.setState({ chosen: key });
            focusField();
          }}
        />
        {template === INSERT_TEMPLATE && (
          <PositionPicker value={position} onChange={value => requestStore.setState({ position: value })} />
        )}
        <AttachButtons />
        <IconAction label="Copiar como markdown" icon="markdown" onClick={copyContext} />
        <IconAction
          label="Adjuntar logs del navegador"
          icon="logs"
          on={logsOn}
          onClick={() => logStore.setState(state => ({ enabled: !state.enabled }))}
        />
        <Tooltip text={editing === undefined ? 'Enviar' : 'Guardar pick'}>
          <Button
            size="icon"
            variant="solid"
            tone="brand"
            aria-label={editing === undefined ? 'Enviar' : 'Guardar pick'}
            onClick={editing === undefined ? send : closeComposer}
            disabled={editing === undefined && !text.trim()}
          >
            <Icon name={editing === undefined ? 'send' : 'check'} />
          </Button>
        </Tooltip>
      </div>
      {problem && <div class={`status ${result.status}`}>{result.message}</div>}
      <div class="target">
        <TargetLabel target={target} element={picked} />
      </div>
      {editing !== undefined && <PickOptions />}
    </div>
  );
};
