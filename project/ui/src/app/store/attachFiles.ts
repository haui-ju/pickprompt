import { MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS } from '@pickprompt/common/attachmentLimits';
import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';

import { pickStore } from './pickStore';
import { requestStore } from './requestStore';
import { session } from './session';

const MEGABYTES = MAX_ATTACHMENT_BYTES / 1024 / 1024;

const toBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const fail = (message: string) => requestStore.setState({ result: { status: 'failed', message } });

const add = async (blob: Blob, name: string) => {
  const { attachments } = requestStore.getState();
  if (attachments.length >= MAX_ATTACHMENTS) return fail(`Máximo ${MAX_ATTACHMENTS} adjuntos`);
  if (blob.size > MAX_ATTACHMENT_BYTES) return fail(`${name} pasa de ${MEGABYTES} MB`);
  const next: AttachmentInput = { name, mime: blob.type, data: await toBase64(blob) };
  requestStore.setState(state => ({ attachments: [...state.attachments, next], result: undefined }));
};

export const attachFiles = async (files: File[]) => {
  for (const file of files) await add(file, file.name);
};

export const captureTarget = async () => {
  const { picked } = pickStore.getState();
  if (!picked) return;
  const blob = await session.capture(picked).catch(() => undefined);
  if (!blob) return fail('No se pudo capturar el elemento');
  await add(blob, 'captura.png');
};

export const removeAttachment = (index: number) =>
  requestStore.setState(state => ({ attachments: state.attachments.filter((_, item) => item !== index) }));
