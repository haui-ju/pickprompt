import type { ComponentChildren } from 'preact';
import switchCss from './Switch.css';
import { registerStyles } from '../../lib/styles';

registerStyles(switchCss);

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ComponentChildren;
}

export const Switch = ({ checked, onChange, children }: SwitchProps) => (
  <label class="switch">
    <input
      type="checkbox"
      role="switch"
      checked={checked}
      onChange={event => onChange((event.target as HTMLInputElement).checked)}
    />
    <span class="switch-track" aria-hidden="true" />
    <span>{children}</span>
  </label>
);
