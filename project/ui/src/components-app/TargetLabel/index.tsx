import type { PickedElement } from '@pickprompt/common/pickedElement';
import { useMemo } from 'preact/hooks';

import { Tooltip } from '../../components/Tooltip';
import { describeOrigin } from '../../lib/pick';
import targetLabelCss from './TargetLabel.css';
import { registerStyles } from '../../lib/styles';

registerStyles(targetLabelCss);

const MAX_HTML_LENGTH = 600;

interface TargetLabelProps {
  target: PickedElement;
  element?: Element;
  beside?: string;
}

export const TargetLabel = ({ target, element, beside }: TargetLabelProps) => {
  const { label, path } = describeOrigin(target);
  const html = useMemo(() => element?.outerHTML.slice(0, MAX_HTML_LENGTH) ?? '', [element]);
  return (
    <Tooltip header={path} text={html} position="top" beside={beside}>
      <span class="target-label">{label}</span>
    </Tooltip>
  );
};
