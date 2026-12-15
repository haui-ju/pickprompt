import { draftStore } from '../draft/draftStore';
import { cancelPick } from '../pick/cancelPick';
import { templateStore } from '../template/templateStore';

export const finishSend = () => {
  cancelPick();
  draftStore.setState({ drafts: [], editing: undefined, listOpen: false, message: '' });
  templateStore.setState({ chosen: undefined });
};
