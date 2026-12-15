import { pickStore } from '../pick/pickStore';
import { saveEditing } from '../draft/saveEditing';

export const closeComposer = () => {
  saveEditing();
  pickStore.setState({ composing: false });
};
