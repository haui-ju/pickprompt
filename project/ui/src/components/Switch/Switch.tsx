import type { ComponentChildren } from 'preact';

export interface SwitchProps {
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
