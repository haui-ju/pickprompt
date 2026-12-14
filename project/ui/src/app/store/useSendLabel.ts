import { draftStore } from './draftStore';
import { useStore } from './useStore';

export const useSendLabel = () =>
  useStore(draftStore, ({ mode, queued }) => (mode === 'each' && queued ? 'Enviar en cola' : 'Enviar tanda completa'));
