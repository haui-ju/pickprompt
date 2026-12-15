import type { PickedElement } from '@pickprompt/common/pickedElement';

import { Button } from '../../../components/Button';
import { Chip } from '../../../components/Chip';
import { Icon } from '../../../components/Icon';
import { chipLabel, describeOrigin } from '../../../lib/pick';
import answerHeaderCss from './AnswerHeader.css';
import { registerStyles } from '../../../lib/styles';

registerStyles(answerHeaderCss);

export const AnswerHeader = ({ target, onClose }: { target: PickedElement; onClose: () => void }) => (
  <header class="answer-header">
    <Chip tone="brand" variant="soft-outline">
      {chipLabel(target)}
    </Chip>
    <div class="answer-title">
      <strong>{target.text ?? target.selector}</strong>
      <small>{describeOrigin(target).label}</small>
    </div>
    <Button size="icon" variant="ghost" aria-label="Cerrar" onClick={onClose}>
      <Icon name="close" />
    </Button>
  </header>
);
