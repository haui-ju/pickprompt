import { MAX_AREA_ELEMENTS } from '@pickprompt/common/selectionLimits';

import { buildSelector } from '../pick/buildSelector';
import type { Measurable } from '../pick/rectOf';
import type { Found } from './Found';

const contains = (outer: DOMRect, inner: DOMRect) =>
  outer.left <= inner.left && outer.top <= inner.top && outer.right >= inner.right && outer.bottom >= inner.bottom;

const crosses = (first: DOMRect, second: DOMRect) =>
  first.left < second.right && first.right > second.left && first.top < second.bottom && first.bottom > second.top;

/** Describes a viewport rectangle: the smallest element that wraps it and the outermost elements it crosses. */
export const readArea = (doc: Document, host: Element, area: DOMRect, box: Measurable): Found => {
  const wrapping: Element[] = [];
  const crossed: Element[] = [];
  for (const element of doc.body.querySelectorAll('*')) {
    if (host.contains(element)) continue;
    const rect = element.getBoundingClientRect();
    if (contains(rect, area)) wrapping.push(element);
    else if (crosses(rect, area)) crossed.push(element);
  }
  const inside = new Set(crossed);
  const elements = crossed
    .filter(element => !inside.has(element.parentElement!))
    .slice(0, MAX_AREA_ELEMENTS)
    .map(buildSelector);
  return {
    element: wrapping.at(-1) ?? doc.body,
    selection: { kind: 'area', width: Math.round(area.width), height: Math.round(area.height), elements },
    box,
  };
};
