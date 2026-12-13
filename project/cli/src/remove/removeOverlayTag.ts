const TAG =
  /\{process\.env\.\w+ === "(?:[^"\\]|\\.)*" && <script async src="http:\/\/localhost:\d+\/overlay\.js" \/>\}/;
const TAG_LINE = new RegExp(`^[ \\t]*${TAG.source}\\n`, 'm');

export type Removal = { status: 'removed'; source: string } | { status: 'absent' } | { status: 'modified' };

export const removeOverlayTag = (layout: string): Removal => {
  if (!layout.includes('/overlay.js')) return { status: 'absent' };
  if (!TAG.test(layout)) return { status: 'modified' };
  const pattern = TAG_LINE.test(layout) ? TAG_LINE : TAG;
  return { status: 'removed', source: layout.replace(pattern, '') };
};
