import { draftStore } from '../draft/draftStore';
import { pickStore } from './pickStore';

export const cancelPick = () => {
  const { stop, multi } = pickStore.getState();
  stop?.();
  draftStore.setState(
    multi ? { drafts: [], editing: undefined, listOpen: false, message: '' } : { editing: undefined },
  );
  pickStore.setState({
    picking: false,
    multi: false,
    area: false,
    composing: false,
    hovered: undefined,
    range: undefined,
    box: undefined,
  });
};
