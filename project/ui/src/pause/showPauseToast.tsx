import { h } from 'preact';

import { Toast, toastCss } from '../components/Toast';
import { mountInShadow } from '../mount/mountInShadow';

const TOAST_MS = 2200;

const MESSAGES = {
  paused: { title: 'Animaciones en pausa', body: 'Señala el fotograma que quieres cambiar.' },
  resumed: { title: 'Animaciones reanudadas', body: 'Todo vuelve a moverse.' },
};

export const showPauseToast = (paused: boolean) => {
  const { title, body } = MESSAGES[paused ? 'paused' : 'resumed'];
  const close = mountInShadow(toastCss, () => h(Toast, { title }, body));
  setTimeout(close, TOAST_MS);
};
