import { threadStore } from '../thread/threadStore';
import type { SentRequest } from './SentRequest';

export const openInThread = ({ id, question, template, element, box, target }: SentRequest) => {
  if (threadStore.getState().thread?.entries.some(entry => entry.id === id)) return;
  threadStore.getState().addQuestion({ id, question, template }, element, target, box);
};
