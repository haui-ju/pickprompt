import { VARIANTS, type Tone } from '../common';

export const StatusDot = ({ tone, label }: { tone: Tone; label: string }) => (
  <span class={`status-dot ${VARIANTS.tone[tone].className}`} role="img" aria-label={label} />
);
