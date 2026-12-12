import type { IconName } from '../../icons/iconPaths';

export interface ToneStyle {
  className: string;
  icon: IconName;
}

export const VARIANTS = {
  tone: {
    neutral: { className: 'tone-neutral', icon: 'info' },
    brand: { className: 'tone-brand', icon: 'info' },
    info: { className: 'tone-info', icon: 'info' },
    success: { className: 'tone-success', icon: 'check' },
    warning: { className: 'tone-warning', icon: 'alert' },
    error: { className: 'tone-error', icon: 'error' },
  } satisfies Record<string, ToneStyle>,
  style: {
    solid: 'variant-solid',
    soft: 'variant-soft',
    outline: 'variant-outline',
    'soft-outline': 'variant-soft-outline',
    ghost: 'variant-ghost',
  },
} as const;

export type Tone = keyof typeof VARIANTS.tone;
export type Variant = keyof typeof VARIANTS.style;
