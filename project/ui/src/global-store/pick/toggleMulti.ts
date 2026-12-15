import { draftStore } from '../draft/draftStore';
import { beginPick } from './beginPick';
import { pickStore } from './pickStore';
import { restartPick } from './restartPick';

export const toggleMulti = () =>
  restartPick(pickStore.getState().multi, () => {
    beginPick(true);
    draftStore.setState({ listOpen: true });
  });
