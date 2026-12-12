import type { IconName } from '../../icons/iconPaths';
import { Icon } from '../Icon';

export interface IconButtonProps {
  icon: IconName;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export const IconButton = ({ icon, label, onClick, disabled = false }: IconButtonProps) => (
  <button type="button" class="icon-button" aria-label={label} data-tip={label} disabled={disabled} onClick={onClick}>
    <Icon name={icon} />
  </button>
);
