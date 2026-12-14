import type { Rect } from '../components/Highlight';

export type Measurable = Pick<Element, 'isConnected' | 'getBoundingClientRect'>;

export const rectOf = (element: Measurable): Rect => {
  const { top, left, width, height } = element.getBoundingClientRect();
  return { top, left, width, height };
};
