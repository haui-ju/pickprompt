import type { ComponentChildren } from 'preact';

import { lookClass, VARIANTS, type Tone, type Variant } from '../common';
import { Icon } from '../Icon';
import noticeCss from './Notice.css';
import { registerStyles } from '../../lib/styles';

registerStyles(noticeCss);

interface NoticeProps {
  tone: Tone;
  children: ComponentChildren;
  variant?: Variant;
}

export const Notice = ({ tone, children, variant = 'soft-outline' }: NoticeProps) => (
  <div class={`notice ${lookClass(variant, tone)}`} role="status">
    <Icon name={VARIANTS.tone[tone].icon} />
    <span>{children}</span>
  </div>
);
