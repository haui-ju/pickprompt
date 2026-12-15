import { draftStore } from './draftStore';
import { textOf } from './textOf';
import { pickStore } from '../pick/pickStore';
import { saveEditing } from './saveEditing';
import { templateStore } from '../template/templateStore';
import { composerStore } from '../composer/composerStore';

export const editDraft = (index: number) => {
  saveEditing();
  const state = draftStore.getState();
  const draft = state.drafts[index];
  if (!draft) return;
  draftStore.setState({ editing: index });
  composerStore.setState({ text: textOf(state, index), position: draft.position, attachments: draft.attachments });
  templateStore.setState({ chosen: draft.template });
  pickStore.setState({ picked: draft.element, target: draft.target, locating: draft.locating, composing: true });
};
