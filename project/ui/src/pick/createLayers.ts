export interface Point {
  x: number;
  y: number;
}

export const MAX_ASIDE = 2;

export const createLayers = (doc: Document, host: Element) => {
  let aside: Element[] = [];

  const isBackground = (element: Element) => element === doc.body || element === doc.documentElement;

  const covers = ({ x, y }: Point, element: Element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return x >= left && x <= right && y >= top && y <= bottom;
  };

  const below = ({ x, y }: Point) =>
    doc.elementsFromPoint(x, y).find(element => !host.contains(element) && !aside.some(item => item.contains(element)));

  const withoutPointer = ({ x, y }: Point, root?: Element) => {
    if (!root || isBackground(root)) return root;
    const hidden = [...root.querySelectorAll('*')].filter(
      element => covers({ x, y }, element) && getComputedStyle(element).pointerEvents === 'none',
    );
    return hidden.at(-1) ?? root;
  };

  return {
    aside: () => aside,
    resolve: (point: Point, pointed?: Element) => {
      if (aside.length && !covers(point, aside[0])) aside = [];
      return withoutPointer(point, aside.length ? below(point) : pointed);
    },
    peel: (point: Point, current: Element) => {
      if (isBackground(current)) return;
      if (aside.length >= MAX_ASIDE) return void (aside = []);
      aside = [...aside, current];
      const next = below(point);
      if (!next || isBackground(next)) aside = [];
    },
  };
};
