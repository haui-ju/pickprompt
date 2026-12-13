import type { RequestMode } from '@pickprompt/common/requestMode';

import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { SegmentedControl } from '../../components/SegmentedControl';
import { Tooltip } from '../../components/Tooltip';
import { pickStore } from '../store/pickStore';
import { requestStore } from '../store/requestStore';
import { useStore } from '../store/useStore';

const MODES: { value: RequestMode; label: string }[] = [
  { value: 'change', label: 'Normal' },
  { value: 'ask', label: 'Preguntar' },
];

const PLACEHOLDER: Record<RequestMode, string> = { change: '¿Qué quieres cambiar?', ask: '¿Qué quieres saber?' };

export const Composer = () => {
  const target = useStore(pickStore, state => state.target);
  const text = useStore(requestStore, state => state.text);
  const mode = useStore(requestStore, state => state.mode);
  const send = useStore(requestStore, state => state.send);

  if (!target) return null;

  return (
    <div class="composer">
      <SegmentedControl
        label="Modo"
        options={MODES}
        value={mode}
        onChange={value => requestStore.setState({ mode: value as RequestMode })}
      />
      <div class="row composer-input">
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
    </div>
  );
};
