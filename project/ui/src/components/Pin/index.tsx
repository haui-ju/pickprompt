import type { ComponentChildren } from 'preact';

import { lookClass, type Tone, type Variant } from '../common';
import pinCss from './Pin.css';
import { registerStyles } from '../../lib/styles';

registerStyles(pinCss);

interface PinProps {
  children: ComponentChildren;
  variant?: Variant;
  tone?: Tone;
  empty?: boolean;
}

export const Pin = ({ children, variant = 'solid', tone = 'brand', empty = false }: PinProps) => {
  const look = empty ? `pin-empty ${lookClass('outline', tone)}` : lookClass(variant, tone);
  return <span class={`pin ${look}`}>{children}</span>;
};
