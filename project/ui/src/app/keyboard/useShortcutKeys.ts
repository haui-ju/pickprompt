import { useEffect } from 'preact/hooks';

import { isInOwnDialog } from '../../shortcuts/isInOwnDialog';
import { matchShortcut } from '../../shortcuts/matchShortcut';
import { copyContext } from '../store/copyContext';
import { dockStore } from '../store/dockStore';
import { pickStore } from '../store/pickStore';
import { serverStore } from '../store/serverStore';

const ACTIONS = {
  area: () => pickStore.getState().toggleArea(),
  pause: () => void dockStore.getState().togglePause(),
  markdown: () => pickStore.getState().composing && copyContext(),
};

const names = Object.keys(ACTIONS) as Array<keyof typeof ACTIONS>;

/** Runs the area, pause and markdown actions when their configured shortcut is pressed with the bar open. */
export const useShortcutKeys = () =>
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!dockStore.getState().open || isInOwnDialog(event)) return;
      const { shortcuts } = serverStore.getState();
      const name = names.find(item => matchShortcut(event, shortcuts[item].signature));
      if (!name) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      ACTIONS[name]();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
