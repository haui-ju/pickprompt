import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import tooltipCss from './Tooltip.css';
import { registerStyles } from '../../lib/styles';

registerStyles(tooltipCss);

interface TooltipProps {
  text: string;
  children: ComponentChildren;
  position?: 'top' | 'bottom';
  header?: string;
  beside?: string;
}

const EDGE = 8;
const GAP = 6;
const RICH_WIDTH = 480;
const RICH_HEIGHT = 240;

export const Tooltip = ({ text, children, position = 'top', header, beside }: TooltipProps) => {
  const anchor = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState<{ left?: string; right?: string; top?: string; bottom?: string }>();

  const locatePlain = (rect: DOMRect) => {
    const bubbleElement = bubble.current;
    if (!bubbleElement) return;
    const previous = bubbleElement.style.cssText;
    bubbleElement.style.cssText = 'left:0;top:0;bottom:auto';
    const origin = bubbleElement.getBoundingClientRect();
    const { width, height } = origin;
    const left = Math.max(EDGE, Math.min(rect.left + (rect.width - width) / 2, window.innerWidth - width - EDGE));
    const top = position === 'top' ? rect.top - height - GAP : rect.bottom + GAP;
    bubbleElement.style.cssText = previous;
    setPlace({ left: `${left - origin.left}px`, top: `${top - origin.top}px`, bottom: 'auto' });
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
    const below = window.innerHeight - rect.bottom >= RICH_HEIGHT + EDGE;
    setPlace(below ? { left, top: `${rect.bottom}px` } : { left, bottom: `${window.innerHeight - rect.top}px` });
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
