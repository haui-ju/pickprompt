import type { ComponentChildren } from 'preact';

import { lookClass, type Tone, type Variant } from '../common';

export interface BadgeProps {
  children: ComponentChildren;
  variant?: Variant;
  tone?: Tone;
}

export const Badge = ({ children, variant = 'outline', tone = 'neutral' }: BadgeProps) => (
  <span class={`badge ${lookClass(variant, tone)}`}>{children}</span>
);
