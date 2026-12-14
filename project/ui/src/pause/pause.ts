import { showPauseToast } from './showPauseToast';
import { toggleFreeze } from './toggleFreeze';

window.__pp!.pause = () => {
  const paused = toggleFreeze(document);
  showPauseToast(paused);
  return paused;
};
