import { removeAttachment } from '../../global-store/composer/removeAttachment';
import { session } from '../../global-store/session/session';
import { useStore } from '../../lib/store';
import { Chip } from '../../components/Chip';
import { registerStyles } from '../../lib/styles';
import attachmentChipsCss from './AttachmentChips.css';
import { composerStore } from '../../global-store/composer/composerStore';

registerStyles(attachmentChipsCss);

export const AttachmentChips = () => {
  const attachments = useStore(composerStore, state => state.attachments);
  if (!attachments.length) return null;
  return (
    <div class="attachments">
      {attachments.map((attachment, index) => (
        <Chip key={index}>
          {attachment.mime.startsWith('image/') ? (
            <button type="button" onClick={() => void session.preview(attachment)}>
              <span class="attachment-name">{attachment.name}</span>
            </button>
          ) : (
            <span class="attachment-name">{attachment.name}</span>
          )}
          <button
            type="button"
            title={attachment.name}
            aria-label={`Quitar ${attachment.name}`}
            onClick={() => removeAttachment(index)}
          >
            ×
          </button>
        </Chip>
      ))}
    </div>
  );
};
