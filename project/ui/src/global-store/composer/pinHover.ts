import { closeComposer } from './closeComposer';
import { session } from '../session/session';
import { composerStore } from './composerStore';

const CLOSE_DELAY_MS = 320;

let timer: ReturnType<typeof setTimeout> | undefined;

const isWriting = () =>
  Boolean(composerStore.getState().text) && session.host.shadowRoot?.activeElement?.tagName === 'TEXTAREA';

export const pinHover = {
  hold: () => clearTimeout(timer),
  release: () => {
    clearTimeout(timer);
    timer = setTimeout(() => isWriting() || closeComposer(), CLOSE_DELAY_MS);
  },
};
