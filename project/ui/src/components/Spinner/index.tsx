import { VARIANTS, type Tone } from '../common';
import spinnerCss from './Spinner.css';
import { registerStyles } from '../../lib/styles';

registerStyles(spinnerCss);

interface SpinnerProps {
  label?: string;
  tone?: Tone;
  size?: 'default' | 'large';
}

export const Spinner = ({ label = 'Cargando', tone = 'brand', size = 'default' }: SpinnerProps) => (
  <span class={`spinner spinner-${size} ${VARIANTS.tone[tone].className}`} role="status" aria-label={label} />
);
