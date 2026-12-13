import { currentDraft } from './currentDraft';
import { draftStore } from './draftStore';

export const saveEditing = () => {
  const { editing, update } = draftStore.getState();
  const draft = currentDraft();
  if (editing === undefined || !draft) return;
  update(editing, draft);
  draftStore.setState({ editing: undefined });
};
