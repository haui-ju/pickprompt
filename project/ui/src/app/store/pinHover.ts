import { closeComposer } from './closeComposer';
import { requestStore } from './requestStore';
import { session } from './session';

const CLOSE_DELAY_MS = 320;

let timer: ReturnType<typeof setTimeout> | undefined;

const isWriting = () =>
  Boolean(requestStore.getState().text) && session.host.shadowRoot?.activeElement?.tagName === 'TEXTAREA';

export const pinHover = {
  hold: () => clearTimeout(timer),
  release: () => {
    clearTimeout(timer);
    timer = setTimeout(() => isWriting() || closeComposer(), CLOSE_DELAY_MS);
  },
};
