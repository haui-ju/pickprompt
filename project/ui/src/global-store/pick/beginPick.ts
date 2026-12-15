import { startPick, type Found } from '../../lib/pick';
import { serverStore } from '../server/serverStore';
import { session } from '../session/session';
import { cancelPick } from './cancelPick';
import { hoverElement } from './hoverElement';
import { pickStore } from './pickStore';
import { pinElement } from './pinElement';
import { selectElement } from './selectElement';

const pinAndContinue = (element: Element, found?: Found) => {
  pinElement(element, found);
  beginPick(true);
};

export const beginPick = (multi: boolean) => {
  const through = serverStore.getState().shortcuts.through.signature;
  const stop = startPick(document, session.host, multi ? pinAndContinue : selectElement, {
    hover: hoverElement,
    cancel: multi ? cancelPick : () => pickStore.setState({ picking: false }),
    through,
    drag: (start, end) => session.readSelection?.(start, end) ?? Promise.resolve(undefined),
  });
  pickStore.setState({ picking: true, multi, stop });
};
