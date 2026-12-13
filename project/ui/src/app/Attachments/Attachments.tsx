import { useRef } from 'preact/hooks';

import { Chip } from '../../components/Chip';
import { IconAction } from '../../components/IconAction';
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
      <IconAction label="Adjuntar" icon="attach" onClick={() => input.current?.click()} />
      <IconAction label="Capturar" icon="camera" onClick={captureTarget} />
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
