import { beginPick } from './beginPick';
import { pickStore } from './pickStore';
import { restartPick } from './restartPick';

export const togglePick = () => {
  const { picking, multi, area } = pickStore.getState();
  restartPick(picking && !multi && !area, () => {
    beginPick(false);
    pickStore.setState({ composing: false });
  });
};
