const TRANSPARENT = /^(|transparent|rgba\(.*, 0\))$/;
const NO_IMAGE = /^(|none)$/;
const MEDIA = 'img, svg, canvas, video, picture';

const looksEmpty = (element: Element) => {
  if (element.textContent?.trim() || element.matches(MEDIA) || element.querySelector(MEDIA)) return false;
  const { backgroundColor, backgroundImage } = getComputedStyle(element);
  return NO_IMAGE.test(backgroundImage) && TRANSPARENT.test(backgroundColor);
};

/** Climbs from an invisible overlay (an empty transparent element) to the nearest ancestor that has visible content. */
export const visibleTarget = (element: Element) => {
  let target = element;
  while (target.parentElement && target.parentElement !== document.body && looksEmpty(target))
    target = target.parentElement;
  return target;
};
