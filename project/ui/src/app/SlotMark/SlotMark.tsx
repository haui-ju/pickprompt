import { INSERT_TEMPLATE } from '@pickprompt/common/templateSummary';

import { Highlight } from '../../components/Highlight';
import { slotRect } from '../geometry/slotRect';
import { useElementRect } from '../geometry/useElementRect';
import { pickStore } from '../store/pickStore';
import { requestStore } from '../store/requestStore';
import { selectedTemplate, templateStore } from '../store/templateStore';
import { useStore } from '../store/useStore';

export const SlotMark = () => {
  const composing = useStore(pickStore, state => state.composing);
  const picked = useStore(pickStore, state => state.picked);
  const position = useStore(requestStore, state => state.position);
  const inserting = useStore(templateStore, state => selectedTemplate(state)?.key === INSERT_TEMPLATE);
  const rect = useElementRect(composing && inserting && position ? picked : undefined);

  if (!rect || !position) return null;
  return <Highlight rect={slotRect(rect, position)} state="insert" />;
};
