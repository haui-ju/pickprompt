import { blockPressEvents } from '../../lib/page-input';
import { session } from '../session/session';
import { cancelPick } from './cancelPick';
import { pickStore } from './pickStore';
import { selectElement } from './selectElement';

export const beginArea = () => {
  const unblock = blockPressEvents(window, session.host);
  let cancelled = false;
  let stopDrawing: (() => void) | undefined;
  const stop = () => {
    cancelled = true;
    unblock();
    stopDrawing?.();
  };
  void session
    .drawArea?.({
      draw: box => pickStore.setState({ box }),
      done: found => selectElement(found.element, found),
      cancel: cancelPick,
    })
    .then(release => {
      unblock();
      if (cancelled) return release?.();
      if (!release) return cancelPick();
      stopDrawing = release;
    });
  pickStore.setState({ picking: true, multi: false, area: true, composing: false, stop });
};
