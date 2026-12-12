import type { ComponentChildren } from 'preact';

export interface ButtonProps {
  children: ComponentChildren;
  onClick: () => void;
  active?: boolean;
}

export const Button = ({ children, onClick, active = false }: ButtonProps) => (
  <button type="button" class={active ? 'button active' : 'button'} aria-pressed={active} onClick={onClick}>
    {children}
  </button>
);
