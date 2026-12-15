import { cancelPick } from './cancelPick';

export const restartPick = (active: boolean, start: () => void) => {
  cancelPick();
  if (!active) start();
};
