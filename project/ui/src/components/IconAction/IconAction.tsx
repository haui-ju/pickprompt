import { Button } from '../Button';
import type { IconName } from '../../icons/iconPaths';
import { Icon } from '../Icon';
import { Tooltip } from '../Tooltip';

export interface IconActionProps {
  label: string;
  icon: IconName;
  disabled?: boolean;
  on?: boolean;
  onClick: () => void;
}

export const IconAction = ({ label, icon, disabled, on, onClick }: IconActionProps) => (
  <Tooltip text={label}>
    <Button
      size="icon"
      variant={on ? 'solid' : 'ghost'}
      tone={on ? 'brand' : 'neutral'}
      aria-label={label}
      disabled={disabled}
      aria-pressed={on}
      onClick={onClick}
    >
      <Icon name={icon} />
    </Button>
  </Tooltip>
);
