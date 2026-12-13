import { Button } from '../Button';
import type { IconName } from '../../icons/iconPaths';
import { Icon } from '../Icon';
import { Tooltip } from '../Tooltip';

export interface IconActionProps {
  label: string;
  icon: IconName;
  disabled?: boolean;
  onClick: () => void;
}

export const IconAction = ({ label, icon, disabled, onClick }: IconActionProps) => (
  <Tooltip text={label}>
    <Button size="icon" variant="ghost" aria-label={label} disabled={disabled} onClick={onClick}>
      <Icon name={icon} />
    </Button>
  </Tooltip>
);
