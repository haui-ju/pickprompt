import dividerCss from './Divider.css';
import { registerStyles } from '../../lib/styles';

registerStyles(dividerCss);

export const Divider = ({ orientation = 'horizontal' }: { orientation?: 'horizontal' | 'vertical' }) => (
  <hr class={`divider divider-${orientation}`} aria-orientation={orientation} />
);
