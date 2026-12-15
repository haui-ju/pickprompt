import type { ButtonHTMLAttributes, ComponentChildren } from 'preact';

import { lookClass, type Tone, type Variant } from '../common';
import buttonCss from './Button.css';
import { registerStyles } from '../../lib/styles';

registerStyles(buttonCss);

type NativeProps = Omit<ButtonHTMLAttributes, 'size' | 'class' | 'children'>;

type SizeProps = { size?: 'default' } | { size: 'icon'; 'aria-label': string };

type ButtonProps = NativeProps &
  SizeProps & {
    children: ComponentChildren;
    variant?: Variant;
    tone?: Tone;
    active?: boolean;
  };

export const Button = ({
  children,
  variant = 'outline',
  tone = 'neutral',
  size = 'default',
  active,
  ...native
}: ButtonProps) => {
  const sizeClass = size === 'icon' ? ' button-icon' : '';
  return (
    <button
      type="button"
      aria-pressed={active}
      {...native}
      class={`button${sizeClass} ${lookClass(variant, tone, active)}`}
    >
      {children}
    </button>
  );
};
