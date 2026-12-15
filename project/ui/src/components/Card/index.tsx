import type { ComponentChildren } from 'preact';

import { lookClass, type Tone, type Variant } from '../common';
import cardCss from './Card.css';
import { registerStyles } from '../../lib/styles';

registerStyles(cardCss);

interface CardProps {
  children: ComponentChildren;
  header?: ComponentChildren;
  variant?: Variant;
  tone?: Tone;
}

export const Card = ({ children, header, variant = 'outline', tone = 'neutral' }: CardProps) => (
  <div class={`card ${lookClass(variant, tone)}`}>
    {header && <div class="card-header">{header}</div>}
    <div class="card-body">{children}</div>
  </div>
);
