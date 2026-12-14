import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';
import { h } from 'preact';

import { DIALOG_STYLES } from '../dialogStyles';
import { mountInShadow } from '../../mount/mountInShadow';
import { ImagePreview } from './ImagePreview';

const toBlob = ({ mime, data }: AttachmentInput) =>
  new Blob([Uint8Array.from(atob(data), char => char.charCodeAt(0))], { type: mime });

export const openPreview = (attachment: AttachmentInput) => {
  const src = URL.createObjectURL(toBlob(attachment));
  mountInShadow(DIALOG_STYLES, close =>
    h(ImagePreview, {
      name: attachment.name,
      src,
      onClose: () => {
        URL.revokeObjectURL(src);
        close();
      },
    }),
  );
};
