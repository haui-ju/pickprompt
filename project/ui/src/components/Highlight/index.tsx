import type { Rect } from '../../lib/geometry';
import { VARIANTS } from '../common';
import highlightCss from './Highlight.css';
import { registerStyles } from '../../lib/styles';

registerStyles(highlightCss);

const STATE_TONE = {
  hover: 'brand',
  loading: 'brand',
  done: 'success',
  error: 'error',
  insert: 'brand',
  aside: 'neutral',
  text: 'brand',
} as const;

type HighlightState = keyof typeof STATE_TONE;

interface HighlightProps {
  rect: Rect;
  state: HighlightState;
  label?: string;
}

const toPixels = ({ top, left, width, height }: Rect) => ({
  top: `${top}px`,
  left: `${left}px`,
  width: `${width}px`,
  height: `${height}px`,
});

export const Highlight = ({ rect, state, label }: HighlightProps) => (
  <div class={`highlight highlight-${state} ${VARIANTS.tone[STATE_TONE[state]].className}`} style={toPixels(rect)}>
    {label && <span class="highlight-label">{label}</span>}
  </div>
);
