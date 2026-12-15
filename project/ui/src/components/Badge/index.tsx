import type { ComponentChildren } from 'preact';

import { lookClass, type Tone, type Variant } from '../common';
import badgeCss from './Badge.css';
import { registerStyles } from '../../lib/styles';

registerStyles(badgeCss);

interface BadgeProps {
  children: ComponentChildren;
  variant?: Variant;
  tone?: Tone;
}

export const Badge = ({ children, variant = 'outline', tone = 'neutral' }: BadgeProps) => (
  <span class={`badge ${lookClass(variant, tone)}`}>{children}</span>
);
