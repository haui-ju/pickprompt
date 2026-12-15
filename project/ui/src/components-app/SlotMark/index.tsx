import { INSERT_TEMPLATE } from '@pickprompt/common/templateSummary';

import { Highlight } from '../../components/Highlight';
import { slotRect } from '../../lib/geometry';
import { useElementRect } from '../common';
import { pickStore } from '../../global-store/pick/pickStore';
import { selectedTemplate } from '../../global-store/template/selectedTemplate';
import { templateStore } from '../../global-store/template/templateStore';
import { useStore } from '../../lib/store';
import { composerStore } from '../../global-store/composer/composerStore';

export const SlotMark = () => {
  const composing = useStore(pickStore, state => state.composing);
  const picked = useStore(pickStore, state => state.picked);
  const position = useStore(composerStore, state => state.position);
  const inserting = useStore(templateStore, state => selectedTemplate(state)?.key === INSERT_TEMPLATE);
  const rect = useElementRect(composing && inserting && position ? picked : undefined);

  if (!rect || !position) return null;
  return <Highlight rect={slotRect(rect, position)} state="insert" />;
};
