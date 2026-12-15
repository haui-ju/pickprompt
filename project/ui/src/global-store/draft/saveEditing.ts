import { currentDraft } from './currentDraft';
import { draftStore } from './draftStore';

export const saveEditing = () => {
  const { editing, update, mode, chooseCommonType } = draftStore.getState();
  const draft = currentDraft();
  if (editing === undefined || !draft) return;
  if (mode === 'each') update(editing, draft);
  else {
    update(editing, { ...draft, text: '' });
    draftStore.setState({ message: draft.text });
  }
  if (mode === 'single') chooseCommonType(draft.template);
  draftStore.setState({ editing: undefined });
};
