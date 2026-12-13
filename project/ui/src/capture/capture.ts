import { toBlob } from 'html-to-image';

const MAX_PIXEL_RATIO = 2;

window.__pp!.capture = async element => {
  const blob = await toBlob(element as HTMLElement, { pixelRatio: Math.min(devicePixelRatio, MAX_PIXEL_RATIO) });
  if (!blob) throw new Error('capture');
  return blob;
};
