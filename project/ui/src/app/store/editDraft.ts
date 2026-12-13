import { draftStore } from './draftStore';
import { pickStore } from './pickStore';
import { requestStore } from './requestStore';
import { templateStore } from './templateStore';

export const editDraft = (index: number) => {
  const draft = draftStore.getState().drafts[index];
  if (!draft) return;
  pickStore.getState().stop?.();
  draftStore.setState({ editing: index });
  requestStore.setState({ text: draft.text, position: draft.position, attachments: draft.attachments });
  templateStore.setState({ chosen: draft.template });
  pickStore.setState({
    picked: draft.element,
    target: draft.target,
    locating: draft.locating,
    picking: false,
    composing: true,
  });
};
