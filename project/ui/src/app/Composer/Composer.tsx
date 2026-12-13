import type { RequestMode } from '@pickprompt/common/requestMode';
import { useLayoutEffect } from 'preact/hooks';

import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { useDismiss } from '../../components/common';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { SegmentedControl } from '../../components/SegmentedControl';
import { Tooltip } from '../../components/Tooltip';
import { formatTarget } from '../../pick/formatTarget';
import { placeNear } from '../geometry/placeNear';
import { useElementRect } from '../geometry/useElementRect';
import { pickStore } from '../store/pickStore';
import { requestStore } from '../store/requestStore';
import { useStore } from '../store/useStore';

const MODES: { value: RequestMode; label: string }[] = [
  { value: 'change', label: 'Normal' },
  { value: 'ask', label: 'Preguntar' },
];

const PLACEHOLDER: Record<RequestMode, string> = { change: '¿Qué quieres cambiar?', ask: '¿Qué quieres saber?' };

const WIDTH = 420;

const close = () => pickStore.setState({ composing: false });

export const Composer = () => {
  const composing = useStore(pickStore, state => state.composing);
  const picked = useStore(pickStore, state => state.picked);
  const target = useStore(pickStore, state => state.target);
  const text = useStore(requestStore, state => state.text);
  const mode = useStore(requestStore, state => state.mode);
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
      <div class="composer-bar">
        <Chip tone="brand" variant="soft-outline">
          {target.tag}
        </Chip>
        <SegmentedControl
          label="Modo"
          options={MODES}
          value={mode}
          onChange={value => requestStore.setState({ mode: value as RequestMode })}
        />
        <Button size="icon" variant="ghost" aria-label="Cancelar" onClick={close}>
          <Icon name="close" />
        </Button>
      </div>
      <div class="composer-input">
        <Field
          value={text}
          placeholder={PLACEHOLDER[mode]}
          onChange={value => requestStore.setState({ text: value })}
          onSubmit={send}
        />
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
