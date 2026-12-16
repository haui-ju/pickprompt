import { MODULE_TAG, OVERLAY_TAG } from '../init/overlayTagPattern';

const PATTERNS = [OVERLAY_TAG, MODULE_TAG];

type Removal = { status: 'removed'; source: string } | { status: 'absent' } | { status: 'modified' };

export const removeOverlayTag = (source: string): Removal => {
  if (!source.includes('/overlay.js')) return { status: 'absent' };
  const tag = PATTERNS.find(pattern => pattern.test(source));
  if (!tag) return { status: 'modified' };
  const line = new RegExp(`^[ \\t]*${tag.source}\\n`, 'm');
  return { status: 'removed', source: source.replace(line.test(source) ? line : tag, '') };
};
