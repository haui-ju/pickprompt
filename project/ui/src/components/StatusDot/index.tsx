import { VARIANTS, type Tone } from '../common';
import statusDotCss from './StatusDot.css';
import { registerStyles } from '../../lib/styles';

registerStyles(statusDotCss);

export const StatusDot = ({ tone, label }: { tone: Tone; label: string }) => (
  <span class={`status-dot ${VARIANTS.tone[tone].className}`} role="img" aria-label={label} />
);
