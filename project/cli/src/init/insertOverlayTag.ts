export const OVERLAY_TAG =
  '{process.env.NODE_ENV === "development" && <script async src="http://localhost:4300/overlay.js" />}';

export type Insertion = { status: 'inserted'; source: string } | { status: 'present' } | { status: 'unsupported' };

export const insertOverlayTag = (layout: string): Insertion => {
  if (layout.includes('/overlay.js')) return { status: 'present' };
  const closing = layout.lastIndexOf('</body>');
  if (closing === -1) return { status: 'unsupported' };
  const before = layout.slice(0, closing);
  const lineStart = before.lastIndexOf('\n') + 1;
  const indent = before.slice(lineStart);
  if (indent.trim() === '') {
    const source = `${layout.slice(0, lineStart)}${indent}  ${OVERLAY_TAG}\n${layout.slice(lineStart)}`;
    return { status: 'inserted', source };
  }
  return { status: 'inserted', source: `${before}${OVERLAY_TAG}${layout.slice(closing)}` };
};
