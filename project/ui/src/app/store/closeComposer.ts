import { pickStore } from './pickStore';
import { saveEditing } from './saveEditing';

export const closeComposer = () => {
  saveEditing();
  pickStore.setState({ composing: false });
};
