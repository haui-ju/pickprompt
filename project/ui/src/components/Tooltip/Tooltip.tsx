import type { ComponentChildren } from 'preact';

export interface TooltipProps {
  text: string;
  children: ComponentChildren;
  position?: 'top' | 'bottom';
}

export const Tooltip = ({ text, children, position = 'top' }: TooltipProps) => (
  <span class={`tooltip tooltip-${position}`}>
    {children}
    <span class="tooltip-text" role="tooltip">
      {text}
    </span>
  </span>
);
