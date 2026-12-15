import type { Measurable } from './Measurable';
import type { Rect } from './Rect';

export const rectOf = (element: Measurable): Rect => {
  const { top, left, width, height } = element.getBoundingClientRect();
  return { top, left, width, height };
};
