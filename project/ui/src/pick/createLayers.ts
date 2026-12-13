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

  return {
    aside: () => aside,
    resolve: (point: Point, pointed?: Element) => {
      if (aside.length && !covers(point, aside[0])) aside = [];
      return aside.length ? below(point) : pointed;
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
