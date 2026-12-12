import type { ComponentChildren } from 'preact';

import { VARIANTS, type Tone, type Variant } from '../common';

export interface ButtonProps {
  children: ComponentChildren;
  onClick: () => void;
  variant?: Variant;
  tone?: Tone;
  active?: boolean;
}

export const Button = ({ children, onClick, variant = 'outline', tone = 'neutral', active }: ButtonProps) => {
  const look = active
    ? `${VARIANTS.style['soft-outline']} ${VARIANTS.tone.brand.className}`
    : `${VARIANTS.style[variant]} ${VARIANTS.tone[tone].className}`;
  return (
    <button type="button" class={`button ${look}`} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  );
};
