import { OVERLAY_TAG } from '../init/overlayTagPattern';

const TAG_LINE = new RegExp(`^[ \\t]*${OVERLAY_TAG.source}\\n`, 'm');

export type Removal = { status: 'removed'; source: string } | { status: 'absent' } | { status: 'modified' };

export const removeOverlayTag = (layout: string): Removal => {
  if (!layout.includes('/overlay.js')) return { status: 'absent' };
  if (!OVERLAY_TAG.test(layout)) return { status: 'modified' };
  const pattern = TAG_LINE.test(layout) ? TAG_LINE : OVERLAY_TAG;
  return { status: 'removed', source: layout.replace(pattern, '') };
};
