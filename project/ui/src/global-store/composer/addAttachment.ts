import { MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS } from '@pickprompt/common/attachmentLimits';
import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';

import { reportAttachmentFailure } from './reportAttachmentFailure';
import { outcomeStore } from '../request/outcomeStore';
import { composerStore } from './composerStore';

const toBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

export const addAttachment = async (blob: Blob, name: string) => {
  const { attachments } = composerStore.getState();
  if (attachments.length >= MAX_ATTACHMENTS) return reportAttachmentFailure(`Máximo ${MAX_ATTACHMENTS} adjuntos`);
  if (blob.size > MAX_ATTACHMENT_BYTES) {
    return reportAttachmentFailure(`${name} pasa de ${MAX_ATTACHMENT_BYTES >> 20} MB`);
  }
  const next: AttachmentInput = { name, mime: blob.type, data: await toBase64(blob) };
  composerStore.setState(state => ({ attachments: [...state.attachments, next] }));
  outcomeStore.setState({ result: undefined });
};
