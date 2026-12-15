import type { InsertPosition } from '@pickprompt/common/insertPositions';

import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import type { IconName } from '../../lib/icons';
import { Tooltip } from '../../components/Tooltip';
import positionPickerCss from './PositionPicker.css';
import { registerStyles } from '../../lib/styles';

registerStyles(positionPickerCss);

const POSITIONS: { key: InsertPosition; label: string; icon: IconName }[] = [
  { key: 'top', label: 'Arriba', icon: 'positionTop' },
  { key: 'bottom', label: 'Abajo', icon: 'positionBottom' },
  { key: 'left', label: 'Izquierda', icon: 'positionLeft' },
  { key: 'right', label: 'Derecha', icon: 'positionRight' },
  { key: 'center', label: 'Centro', icon: 'positionCenter' },
];

interface PositionPickerProps {
  value?: InsertPosition;
  onChange: (position?: InsertPosition) => void;
}

export const PositionPicker = ({ value: position, onChange }: PositionPickerProps) => {
  return (
    <div class="positions" role="group" aria-label="Posición (opcional)">
      {POSITIONS.map(({ key, label, icon }) => (
        <Tooltip key={key} text={label}>
          <Button
            size="icon"
            variant="ghost"
            active={key === position}
            aria-label={label}
            aria-pressed={key === position}
            onClick={() => onChange(key === position ? undefined : key)}
          >
            <Icon name={icon} />
          </Button>
        </Tooltip>
      ))}
    </div>
  );
};
