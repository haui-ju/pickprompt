import { VARIANTS, type Tone, type Variant } from './variants';

export const lookClass = (variant: Variant, tone: Tone, active?: boolean) => {
  if (active) return `${VARIANTS.style['soft-outline']} ${VARIANTS.tone.brand.className}`;
  return `${VARIANTS.style[variant]} ${VARIANTS.tone[tone].className}`;
};
