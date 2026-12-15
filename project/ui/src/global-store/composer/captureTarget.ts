import { addAttachment } from './addAttachment';
import { pickStore } from '../pick/pickStore';
import { reportAttachmentFailure } from './reportAttachmentFailure';
import { session } from '../session/session';

export const captureTarget = async () => {
  const { picked } = pickStore.getState();
  if (!picked) return;
  const blob = await session.capture(picked).catch(() => undefined);
  if (!blob) return reportAttachmentFailure('No se pudo capturar el elemento');
  await addAttachment(blob, 'captura.png');
};
