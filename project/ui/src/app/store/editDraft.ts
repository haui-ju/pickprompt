import { draftStore, textOf } from './draftStore';
import { pickStore } from './pickStore';
import { requestStore } from './requestStore';
import { saveEditing } from './saveEditing';
import { templateStore } from './templateStore';

export const editDraft = (index: number) => {
  saveEditing();
  const state = draftStore.getState();
  const draft = state.drafts[index];
  if (!draft) return;
  draftStore.setState({ editing: index });
  requestStore.setState({ text: textOf(state, index), position: draft.position, attachments: draft.attachments });
  templateStore.setState({ chosen: draft.template });
  pickStore.setState({ picked: draft.element, target: draft.target, locating: draft.locating, composing: true });
};
