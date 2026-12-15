import type { ComponentChildren } from 'preact';

import { VARIANTS, type Tone } from '../common';
import checkboxCss from './Checkbox.css';
import { registerStyles } from '../../lib/styles';

registerStyles(checkboxCss);

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ComponentChildren;
  tone?: Tone;
}

export const Checkbox = ({ checked, onChange, children, tone = 'brand' }: CheckboxProps) => (
  <label class={`checkbox ${VARIANTS.tone[tone].className}`}>
    <input type="checkbox" checked={checked} onChange={event => onChange((event.target as HTMLInputElement).checked)} />
    <span>{children}</span>
  </label>
);
