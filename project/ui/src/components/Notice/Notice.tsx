import type { ComponentChildren } from 'preact';

import { VARIANTS, type Tone } from '../common';
import { Icon } from '../Icon';

export const Notice = ({ tone, children }: { tone: Tone; children: ComponentChildren }) => (
  <div class={`notice ${VARIANTS.style['soft-outline']} ${VARIANTS.tone[tone].className}`} role="status">
    <Icon name={VARIANTS.tone[tone].icon} />
    <span>{children}</span>
  </div>
);
