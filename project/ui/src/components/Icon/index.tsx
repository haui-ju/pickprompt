import { ICON_PATHS, type IconName } from '../../lib/icons';
import iconCss from './Icon.css';
import { registerStyles } from '../../lib/styles';

registerStyles(iconCss);

export const Icon = ({ name }: { name: IconName }) => (
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={ICON_PATHS[name]} />
  </svg>
);
