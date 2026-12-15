import { draftStore } from './draftStore';

export const writtenDrafts = () => {
  const { drafts, mode, message } = draftStore.getState();
  if (mode === 'single') return message.trim() ? drafts : [];
  return drafts.filter(draft => draft.text.trim());
};
