import { showPauseToast } from '../components-app/common';
import { toggleFreeze } from '../lib/pause';

window.__pp!.pause = () => {
  const paused = toggleFreeze(document);
  showPauseToast(paused);
  return paused;
};
