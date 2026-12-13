import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';

export interface TooltipProps {
  text: string;
  children: ComponentChildren;
  position?: 'top' | 'bottom';
  header?: string;
}

const EDGE = 8;
const RICH_WIDTH = 320;
const RICH_HEIGHT = 200;

export const Tooltip = ({ text, children, position = 'top', header }: TooltipProps) => {
  const anchor = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState<{ left: string; top?: string; bottom?: string }>();

  const locate = () => {
    if (!header || !anchor.current) return;
    const rect = anchor.current.getBoundingClientRect();
    const left = `${Math.max(EDGE, Math.min(rect.left, window.innerWidth - RICH_WIDTH - EDGE))}px`;
    const above = rect.top > RICH_HEIGHT;
    setPlace(above ? { left, bottom: `${window.innerHeight - rect.top}px` } : { left, top: `${rect.bottom}px` });
  };

  return (
    <span class={`tooltip tooltip-${position}`} ref={anchor} onPointerEnter={locate}>
      {children}
      <span class={`tooltip-text${header ? ' tooltip-rich' : ''}`} role="tooltip" style={place}>
        {header && <strong>{header}</strong>}
        {text}
      </span>
    </span>
  );
};
