import { OVERLAY_PATTERNS } from '../init/overlayTagPattern';

type Removal = { status: 'removed'; source: string } | { status: 'absent' } | { status: 'modified' };

export const removeOverlayTag = (source: string): Removal => {
  if (!source.includes('/overlay.js')) return { status: 'absent' };
  const tag = OVERLAY_PATTERNS.find(pattern => pattern.test(source));
  if (!tag) return { status: 'modified' };
  const line = new RegExp(`^[ \\t]*${tag.source}\\n`, 'm');
  return { status: 'removed', source: source.replace(line.test(source) ? line : tag, '') };
};
