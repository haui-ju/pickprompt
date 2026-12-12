import type { ComponentChildren } from 'preact';

import { lookClass, type Tone, type Variant } from '../common';

export interface ChipProps {
  children: ComponentChildren;
  variant?: Variant;
  tone?: Tone;
  active?: boolean;
}

export const Chip = ({ children, variant = 'outline', tone = 'neutral', active }: ChipProps) => (
  <span class={`chip ${lookClass(variant, tone, active)}`}>{children}</span>
);
