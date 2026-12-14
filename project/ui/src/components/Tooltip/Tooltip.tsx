import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';

export interface TooltipProps {
  text: string;
  children: ComponentChildren;
  position?: 'top' | 'bottom';
  header?: string;
  beside?: string;
}

const EDGE = 8;
const GAP = 6;
const RICH_WIDTH = 320;
const RICH_HEIGHT = 200;

export const Tooltip = ({ text, children, position = 'top', header, beside }: TooltipProps) => {
  const anchor = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState<{ left?: string; right?: string; top?: string; bottom?: string }>();

  const locatePlain = (rect: DOMRect) => {
    const width = bubble.current?.offsetWidth ?? 0;
    const left = Math.max(EDGE, Math.min(rect.left + (rect.width - width) / 2, window.innerWidth - width - EDGE));
    const vertical =
      position === 'top' ? { bottom: `${window.innerHeight - rect.top + GAP}px` } : { top: `${rect.bottom + GAP}px` };
    setPlace({ left: `${left}px`, ...vertical });
  };

  const locate = () => {
    if (!anchor.current) return;
    const rect = anchor.current.getBoundingClientRect();
    if (!header) return locatePlain(rect);
    const panel = beside ? anchor.current.closest(beside) : null;
    if (panel) {
      const edge = window.innerWidth - panel.getBoundingClientRect().left + EDGE;
      const top = `${Math.max(EDGE, Math.min(rect.top, window.innerHeight - RICH_HEIGHT - EDGE))}px`;
      return setPlace({ left: 'auto', right: `${edge}px`, top });
    }
    const left = `${Math.max(EDGE, Math.min(rect.left, window.innerWidth - RICH_WIDTH - EDGE))}px`;
    const above = rect.top > RICH_HEIGHT;
    setPlace(above ? { left, bottom: `${window.innerHeight - rect.top}px` } : { left, top: `${rect.bottom}px` });
  };

  return (
    <span class={`tooltip tooltip-${position}`} ref={anchor} onPointerEnter={locate} onFocusIn={locate}>
      {children}
      <span ref={bubble} class={`tooltip-text${header ? ' tooltip-rich' : ''}`} role="tooltip" style={place}>
        {header && <strong>{header}</strong>}
        {text}
      </span>
    </span>
  );
};
