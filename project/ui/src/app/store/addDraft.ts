import { collectPicks, draftStore } from './draftStore';
import { currentDraft } from './currentDraft';
import { pickStore } from './pickStore';
import { requestStore } from './requestStore';
import { templateStore } from './templateStore';

export const addDraft = () => {
  const current = currentDraft();
  if (!current) return;
  draftStore.setState({ drafts: collectPicks(current), editing: undefined });
  requestStore.setState({ text: '', position: undefined, attachments: [] });
  templateStore.setState({ chosen: undefined });
  pickStore.setState({ composing: false });
  pickStore.getState().togglePick();
};
