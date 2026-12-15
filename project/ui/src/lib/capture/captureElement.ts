import domToImage from 'dom-to-image-more';

const MAX_PIXEL_RATIO = 2;

/** Renders an element to a PNG image. The rendering library is an implementation detail. */
export const captureElement = (element: Element, devicePixelRatio: number): Promise<Blob> =>
  domToImage.toBlob(element, { pixelRatio: Math.min(devicePixelRatio, MAX_PIXEL_RATIO) });
