import type { PickedElement } from '@pickprompt/common/pickedElement';

import { Button } from '../../../components/Button';
import { Chip } from '../../../components/Chip';
import { Icon } from '../../../components/Icon';
import { formatTarget } from '../../../pick/formatTarget';

export const AnswerHeader = ({ target, onClose }: { target: PickedElement; onClose: () => void }) => (
  <header class="answer-header">
    <Chip tone="brand" variant="soft-outline">
      {target.tag}
    </Chip>
    <div class="answer-title">
      <strong>{target.text ?? target.selector}</strong>
      <small>{formatTarget(target)}</small>
    </div>
    <Button size="icon" variant="ghost" aria-label="Cerrar" onClick={onClose}>
      <Icon name="close" />
    </Button>
  </header>
);
