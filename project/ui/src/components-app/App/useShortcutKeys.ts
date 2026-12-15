import { useEffect } from 'preact/hooks';

import { isInOwnDialog, matchShortcut } from '../../lib/shortcuts';
import { copyContext } from '../../global-store/composer/copyContext';
import { dockStore } from '../../global-store/dock/dockStore';
import { pickStore } from '../../global-store/pick/pickStore';
import { serverStore } from '../../global-store/server/serverStore';
import { toggleArea } from '../../global-store/pick/toggleArea';

const ACTIONS = {
  area: () => toggleArea(),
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
