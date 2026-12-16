import { boundsOf } from '../../lib/geometry';
import { threadStore } from '../thread/threadStore';
import type { SentRequest } from './SentRequest';

export const openInThread = ({ id, question, template, element, box, target, picks }: SentRequest) => {
  if (threadStore.getState().thread?.entries.some(entry => entry.id === id)) return;
  const anchor = picks ? boundsOf(picks.map(pick => pick.element)) : box;
  threadStore.getState().addQuestion({ id, question, template }, element, target, anchor);
};
