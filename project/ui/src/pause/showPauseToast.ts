import { showToast } from '../mount/showToast';

const MESSAGES = {
  paused: { title: 'Animaciones en pausa', body: 'Señala el fotograma que quieres cambiar.' },
  resumed: { title: 'Animaciones reanudadas', body: 'Todo vuelve a moverse.' },
};

export const showPauseToast = (paused: boolean) => {
  const { title, body } = MESSAGES[paused ? 'paused' : 'resumed'];
  showToast(title, body);
};
