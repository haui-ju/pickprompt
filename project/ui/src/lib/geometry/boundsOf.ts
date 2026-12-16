import type { Measurable } from './Measurable';

export const boundsOf = (elements: Measurable[]): Measurable => ({
  isConnected: true,
  getBoundingClientRect: () => {
    const connected = elements.filter(element => element.isConnected);
    const rects = (connected.length ? connected : elements).map(element => element.getBoundingClientRect());
    const left = Math.min(...rects.map(rect => rect.left));
    const top = Math.min(...rects.map(rect => rect.top));
    const right = Math.max(...rects.map(rect => rect.right));
    const bottom = Math.max(...rects.map(rect => rect.bottom));
    return new DOMRect(left, top, right - left, bottom - top);
  },
});
