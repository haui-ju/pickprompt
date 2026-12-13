import { useRef } from 'preact/hooks';

import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { Icon } from '../../components/Icon';
import { Tooltip } from '../../components/Tooltip';
import { attachFiles, captureTarget, removeAttachment } from '../store/attachFiles';
import { requestStore } from '../store/requestStore';
import { useStore } from '../store/useStore';

export const AttachButtons = () => {
  const input = useRef<HTMLInputElement>(null);

  const pick = ({ currentTarget }: Event & { currentTarget: HTMLInputElement }) => {
    void attachFiles([...(currentTarget.files ?? [])]);
    currentTarget.value = '';
  };

  return (
    <>
      <input type="file" multiple hidden ref={input} onChange={pick} />
      <Tooltip text="Adjuntar archivos">
        <Button size="icon" variant="ghost" aria-label="Adjuntar" onClick={() => input.current?.click()}>
          <Icon name="attach" />
        </Button>
      </Tooltip>
      <Tooltip text="Capturar el elemento">
        <Button size="icon" variant="ghost" aria-label="Capturar" onClick={captureTarget}>
          <Icon name="camera" />
        </Button>
      </Tooltip>
    </>
  );
};

export const AttachmentChips = () => {
  const attachments = useStore(requestStore, state => state.attachments);
  if (!attachments.length) return null;
  return (
    <div class="attachments">
      {attachments.map(({ name }, index) => (
        <Chip key={index}>
          {name}
          <button
            type="button"
            class="attachment-remove"
            aria-label={`Quitar ${name}`}
            onClick={() => removeAttachment(index)}
          >
            ×
          </button>
        </Chip>
      ))}
    </div>
  );
};
