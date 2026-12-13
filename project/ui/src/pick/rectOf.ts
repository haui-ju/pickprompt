import type { Rect } from '../components/Highlight';

export const rectOf = (element: Element): Rect => {
  const { top, left, width, height } = element.getBoundingClientRect();
  return { top, left, width, height };
};
