export type Insertion = { status: 'inserted'; source: string } | { status: 'present' } | { status: 'unsupported' };

export const insertOverlayTag = (layout: string, tag: string): Insertion => {
  if (layout.includes('/overlay.js')) return { status: 'present' };
  const closing = layout.lastIndexOf('</body>');
  if (closing === -1) return { status: 'unsupported' };
  const before = layout.slice(0, closing);
  const lineStart = before.lastIndexOf('\n') + 1;
  const indent = before.slice(lineStart);
  if (indent.trim() === '') {
    const source = `${layout.slice(0, lineStart)}${indent}  ${tag}\n${layout.slice(lineStart)}`;
    return { status: 'inserted', source };
  }
  return { status: 'inserted', source: `${before}${tag}${layout.slice(closing)}` };
};
