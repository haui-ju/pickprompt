const segmentOf = (element: Element) => {
  const tag = element.tagName.toLowerCase();
  const siblings = element.parentElement?.children;
  if (!siblings || siblings.length === 1) return tag;
  return `${tag}:nth-child(${[...siblings].indexOf(element) + 1})`;
};

export const buildSelector = (element: Element) => {
  const segments: string[] = [];
  for (let current: Element | null = element; current; current = current.parentElement) {
    if (current.id) {
      segments.unshift(`#${CSS.escape(current.id)}`);
      break;
    }
    if (current === current.ownerDocument.body) break;
    segments.unshift(segmentOf(current));
  }
  return segments.join(' > ') || 'body';
};
